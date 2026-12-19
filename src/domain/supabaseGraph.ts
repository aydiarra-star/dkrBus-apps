import type { BusLine } from './mobilityKnowledge'
import type { RemoteMobilityGraph } from './mobilityKnowledge'
import { documentaryDirections } from './documentaryGraph'
import { hasCompatibleMobilityGraphOverlaps, hasValidMergedMobilityMemberships, hasValidMobilityGraphRelations } from './mobilityGraphIntegrity'

const DATABASE_NAME = 'dakar-bus-supabase-memory'
const STORE_NAME = 'snapshots'
const CACHE_KEY = 'mobility-graph-v2'
const CACHE_MAX_AGE_MS = 24 * 60 * 60 * 1000
const NETWORKS_TO_SYNC = ['ddd', 'aftu', 'tata', 'ter', 'brt'] as const

type CachedGraph = {
  savedAt: number
  graph: RemoteMobilityGraph
}

function openCache(): Promise<IDBDatabase> {
  if (typeof indexedDB === 'undefined') return Promise.reject(new Error('IndexedDB unavailable'))
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, 1)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME)
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('Unable to open local mobility cache'))
  })
}

async function readCache(): Promise<CachedGraph | null> {
  const db = await openCache()
  try {
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readonly')
      const request = transaction.objectStore(STORE_NAME).get(CACHE_KEY)
      request.onsuccess = () => resolve((request.result as CachedGraph | undefined) ?? null)
      request.onerror = () => reject(request.error ?? new Error('Unable to read local mobility cache'))
    })
  } finally {
    db.close()
  }
}

async function writeCache(graph: RemoteMobilityGraph): Promise<void> {
  const db = await openCache()
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readwrite')
      transaction.objectStore(STORE_NAME).put({ savedAt: Date.now(), graph } satisfies CachedGraph, CACHE_KEY)
      transaction.oncomplete = () => resolve()
      transaction.onerror = () => reject(transaction.error ?? new Error('Unable to save local mobility cache'))
      transaction.onabort = () => reject(transaction.error ?? new Error('Local mobility cache write aborted'))
    })
  } finally {
    db.close()
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function hasStringFields(rows: unknown, fields: readonly string[]): boolean {
  return Array.isArray(rows) && rows.every((row) =>
    isRecord(row) && fields.every((field) => typeof row[field] === 'string' && row[field] !== ''),
  )
}

function hasStringArrayFields(rows: unknown, fields: readonly string[]): boolean {
  return Array.isArray(rows) && rows.every((row) =>
    isRecord(row) && fields.every((field) =>
      Array.isArray(row[field]) && (row[field] as unknown[]).every((item) => typeof item === 'string'),
    ),
  )
}

/** Vérifie tous les tableaux consommés ensuite par le merge et le copilote. */
function isMobilityGraph(value: unknown): value is RemoteMobilityGraph {
  if (!isRecord(value) || value.graph_only !== true) return false
  if (typeof value.generated_at !== 'string' || !Number.isFinite(Date.parse(value.generated_at))) return false
  return hasStringFields(value.networks, ['id', 'code'])
    && hasStringFields(value.lines, ['id', 'network_id', 'code', 'status'])
    && hasStringFields(value.directions, ['id', 'line_id', 'direction_code', 'status'])
    && Array.isArray(value.reference_stops)
    && value.reference_stops.every((row) => isRecord(row)
      && typeof row.id === 'string' && row.id !== ''
      && typeof row.canonical_name === 'string')
    && hasStringFields(value.transfers, ['id', 'from_stop_id', 'to_stop_id', 'status'])
    && hasStringFields(value.mobility_sources, ['id', 'name'])
    && hasStringFields(value.service_patterns, ['id', 'direction_id', 'pattern_type', 'status'])
    && Array.isArray(value.ordered_line_stops)
    && value.ordered_line_stops.every((row) =>
      isRecord(row)
      && typeof row.id === 'string'
      && typeof row.direction_id === 'string'
      && typeof row.stop_id === 'string'
      && typeof row.stop_sequence === 'number'
      && Number.isFinite(row.stop_sequence),
    )
    && hasStringFields(value.stop_network_memberships, ['stop_id', 'interchange_status'])
    && hasStringArrayFields(value.stop_network_memberships, ['network_codes', 'line_codes', 'direction_codes'])
    && Array.isArray(value.data_assertions)
    && value.data_assertions.every(isRecord)
    && hasValidMobilityGraphRelations(value)
}

/** Un snapshot trop ancien ou daté dans le futur ne peut pas hydrater le copilote. */
function isFreshGraph(graph: RemoteMobilityGraph, now = Date.now()): boolean {
  const generatedAt = Date.parse(graph.generated_at)
  return generatedAt <= now + 5 * 60 * 1000 && now - generatedAt <= CACHE_MAX_AGE_MS
}

function uniqueById<T extends { id: string }>(rows: T[]): T[] {
  const byId = new Map<string, T>()
  for (const row of rows) byId.set(row.id, row)
  return [...byId.values()]
}

function deriveCandidateLines(graph: RemoteMobilityGraph, localKeys: ReadonlySet<string>): BusLine[] {
  const networkById = new Map(graph.networks.map((network) => [network.id, network]))
  return graph.lines.flatMap((line) => {
    const network = networkById.get(line.network_id)?.code
    if ((network !== 'ddd' && network !== 'aftu' && network !== 'tata') || line.status !== 'candidate') return []
    if (localKeys.has(`${network}:${line.code}`)) return []

    const claims = documentaryDirections(graph, line.id)
    const source = graph.mobility_sources.find((item) => item.id === line.source_id)
    const sourceUrl = source?.url ?? ''
    if (!sourceUrl) return []
    if (!claims.length) return [{
      network,
      code: line.code,
      origin: 'Origine à documenter',
      destination: 'Destination à documenter',
      waypoints: [],
      sourceUrl,
      detailSourceUrl: sourceUrl,
      consultedAt: '',
      publishedAt: null,
      note: 'Identité de ligne candidate conservée ; aucune revendication directionnelle exploitable dans le graphe.',
    } as BusLine]

    // Keep every direction claim discoverable, including reverse-derived,
    // incomplete and competing claims. A partial sequence is never flattened
    // into a fictitious continuous waypoint list.
    return claims.flatMap((claim) => {
      const direction = claim.direction
      const origin = direction.origin_label ?? claim.segments[0]?.stops[0] ?? ''
      const destination = direction.destination_label ?? claim.segments.at(-1)?.stops.at(-1) ?? ''
      if (!origin || !destination) return []
      const issueText = claim.issues.length ? ` Anomalies : ${claim.issues.join(', ')}.` : ''
      const ambiguity = claims.length > 1
        ? ` ${claims.length} revendications directionnelles existent pour cette ligne ; variante conservée séparément.`
        : ''
      const directionLabel = claim.isReturn ? 'Retour' : 'Aller'
      const claimCode = direction.direction_code || 'sens non précisé'
      const methodNote = direction.direction_method === 'source_documented'
        ? 'revendication issue d’une source documentaire'
        : 'sens dérivé ou méthode documentaire non confirmée'
      return [{
        network,
        code: line.code,
        origin,
        destination,
        waypoints: claim.valid ? claim.stops : [],
        sourceUrl,
        detailSourceUrl: sourceUrl,
        consultedAt: '',
        publishedAt: null,
        note: claim.valid
          ? `Fiche candidate du référentiel central — ${directionLabel} (${claimCode}) ; ${methodNote}, validation opérationnelle à confirmer.${ambiguity}`
          : `Fiche candidate incomplète du référentiel central — ${directionLabel} (${claimCode}) ; ${methodNote}, arrêts connus conservés par fragments, sans raccorder les lacunes.${issueText}${ambiguity}`,
      } as BusLine]
    })
  })
}

function mergeGraphs(graphs: RemoteMobilityGraph[]): RemoteMobilityGraph {
  const membershipByStop = new Map<string, RemoteMobilityGraph['stop_network_memberships'][number]>()
  for (const graph of graphs) {
    for (const item of graph.stop_network_memberships) {
      const existing = membershipByStop.get(item.stop_id)
      if (!existing) {
        membershipByStop.set(item.stop_id, {
          ...item,
          network_codes: [...new Set(item.network_codes)],
          line_codes: [...new Set(item.line_codes)],
          direction_codes: [...new Set(item.direction_codes)],
          physical_interchange_verified: false,
        })
        continue
      }
      existing.network_codes = [...new Set([...existing.network_codes, ...item.network_codes])].sort()
      existing.line_codes = [...new Set([...existing.line_codes, ...item.line_codes])].sort()
      existing.direction_codes = [...new Set([...existing.direction_codes, ...item.direction_codes])].sort()
      existing.has_geolocation = existing.has_geolocation || item.has_geolocation
      existing.interchange_status = existing.network_codes.length > 1
        ? (existing.has_geolocation ? 'shared_reference_geolocated_candidate' : 'shared_name_reference_only')
        : 'single_network_reference'
    }
  }

  return {
    generated_at: new Date(Math.min(...graphs.map((graph) => Date.parse(graph.generated_at)))).toISOString(),
    graph_only: true,
    networks: uniqueById(graphs.flatMap((graph) => graph.networks)),
    lines: uniqueById(graphs.flatMap((graph) => graph.lines)),
    directions: uniqueById(graphs.flatMap((graph) => graph.directions)),
    ordered_line_stops: uniqueById(graphs.flatMap((graph) => graph.ordered_line_stops)),
    reference_stops: uniqueById(graphs.flatMap((graph) => graph.reference_stops)),
    stop_network_memberships: [...membershipByStop.values()],
    service_patterns: uniqueById(graphs.flatMap((graph) => graph.service_patterns)),
    transfers: uniqueById(graphs.flatMap((graph) => graph.transfers)),
    data_assertions: graphs.flatMap((graph) => graph.data_assertions),
    mobility_sources: uniqueById(graphs.flatMap((graph) => graph.mobility_sources)),
  }
}

async function fetchNetworkGraph(
  network: typeof NETWORKS_TO_SYNC[number],
  fetcher: typeof fetch,
  config: { endpoint: string; publishableKey: string },
): Promise<RemoteMobilityGraph> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 15_000)
  try {
    const response = await fetcher(
      `${config.endpoint}?graph_only=1&network=${network}`,
      {
        method: 'GET',
        headers: { apikey: config.publishableKey, Accept: 'application/json' },
        cache: 'no-store',
        credentials: 'omit',
        signal: controller.signal,
      },
    )
    if (!response.ok) throw new Error(`Supabase graph request failed: ${response.status}`)
    const payload: unknown = await response.json()
    if (
      !isMobilityGraph(payload)
      || !isFreshGraph(payload)
      || !payload.networks.some((item) => item.code === network)
    ) {
      throw new Error('Invalid, stale or mismatched Supabase mobility graph response')
    }
    return payload
  } finally {
    clearTimeout(timeout)
  }
}

/** Recharge le graphe sauvegardé dans IndexedDB avant de tenter le réseau. */
export async function hydrateSupabaseGraphFromCache(
  localKeys: ReadonlySet<string> = new Set(),
): Promise<{ graph: RemoteMobilityGraph; candidateLines: BusLine[] } | null> {
  try {
    const cached = await readCache()
    const now = Date.now()
    if (
      !cached
      || !Number.isFinite(cached.savedAt)
      || cached.savedAt > now + 5 * 60 * 1000
      || now - cached.savedAt > CACHE_MAX_AGE_MS
      || !isMobilityGraph(cached.graph)
      || !isFreshGraph(cached.graph, now)
    ) return null
    return { graph: cached.graph, candidateLines: deriveCandidateLines(cached.graph, localKeys) }
  } catch {
    return null
  }
}

/** Synchronise les cinq réseaux ; seuls les segments bus alimentent encore le catalogue de lignes candidates. */
export async function refreshSupabaseGraph(
  config: { endpoint: string; publishableKey: string },
  fetcher: typeof fetch = fetch,
  localKeys: ReadonlySet<string> = new Set(),
): Promise<{ ok: boolean; complete: boolean; unavailableNetworks: string[]; networks: number; lines: number; directions: number; stops: number; graph?: RemoteMobilityGraph; candidateLines?: BusLine[] }> {
  const results = await Promise.allSettled(
    NETWORKS_TO_SYNC.map((network) => fetchNetworkGraph(network, fetcher, config)),
  )
  const graphs = results
    .filter((result): result is PromiseFulfilledResult<RemoteMobilityGraph> => result.status === 'fulfilled')
    .map((result) => result.value)
  const unavailableNetworks = NETWORKS_TO_SYNC.filter((network) =>
    !graphs.some((graph) => graph.networks.some((item) => item.code === network)),
  )
  if (graphs.length === 0) {
    return { ok: false, complete: false, unavailableNetworks: [...NETWORKS_TO_SYNC], networks: 0, lines: 0, directions: 0, stops: 0 }
  }

  // Une réponse réseau défaillante ne doit pas rendre les autres arrêts invisibles.
  // Les conflits d'identité restent bloquants : on ne fusionne jamais des données contradictoires.
  if (!hasCompatibleMobilityGraphOverlaps(graphs)) {
    return { ok: false, complete: false, unavailableNetworks, networks: graphs.length, lines: 0, directions: 0, stops: 0 }
  }

  const merged = mergeGraphs(graphs)
  if (!hasValidMergedMobilityMemberships(merged)) {
    return { ok: false, complete: false, unavailableNetworks, networks: graphs.length, lines: 0, directions: 0, stops: 0 }
  }
  const candidateLines = deriveCandidateLines(merged, localKeys)
  const complete = unavailableNetworks.length === 0
  // Un instantané partiel est utilisable en mémoire, mais ne remplace jamais le cache complet.
  if (complete) {
    try {
      await writeCache(merged)
    } catch {
      // IndexedDB reste facultatif ; le graphe en mémoire est déjà utilisable.
    }
  }

  return {
    ok: true,
    complete,
    unavailableNetworks,
    networks: merged.networks.length,
    lines: merged.lines.length,
    directions: merged.directions.length,
    stops: merged.ordered_line_stops.length,
    graph: merged,
    candidateLines,
  }
}

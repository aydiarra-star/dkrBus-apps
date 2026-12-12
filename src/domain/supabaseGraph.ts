import type { BusLine, RemoteMobilityGraph } from './mobilityKnowledge'
import { documentaryDirections } from './documentaryGraph'

const DATABASE_NAME = 'dakar-bus-supabase-memory'
const STORE_NAME = 'snapshots'
const CACHE_KEY = 'mobility-graph-v2'
const CACHE_MAX_AGE_MS = 24 * 60 * 60 * 1000
const NETWORKS_TO_SYNC = ['ddd', 'aftu', 'tata'] as const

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


const NETWORK_CODES = new Set(['ddd', 'aftu', 'tata'])
const ACTIVE_STATUSES = new Set(['candidate', 'verified', 'published'])
const TRANSFER_STATUSES = new Set(['candidate', 'verified'])

type GraphRow = Record<string, unknown>

function row(value: unknown, where: string): GraphRow {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(`${where} is not an object`)
  return value as GraphRow
}

function text(value: unknown, where: string, { allowEmpty = false } = {}): string {
  if (typeof value !== 'string' || (!allowEmpty && !value.trim())) throw new Error(`${where} must be non-empty text`)
  return value.trim()
}

function optionalText(value: unknown, where: string, opts: { max?: number } = {}): string | null {
  if (value == null) return null
  if (typeof value !== 'string') throw new Error(`${where} must be text`)
  const trimmed = value.trim()
  if (trimmed.length > (opts.max ?? 4_096)) throw new Error(`${where} is too long`)
  return trimmed || null
}

function stringArray(value: unknown, where: string): string[] {
  if (value == null) return []
  if (!Array.isArray(value)) throw new Error(`${where} must be a list`)
  const result: string[] = []
  for (const item of value) {
    if (typeof item !== 'string' || !item.trim()) throw new Error(`${where} contains invalid item`)
    result.push(item.trim())
  }
  return [...new Set(result)]
}

function numberOrNull(value: unknown, where: string, { minimum = -Infinity, maximum = Infinity }: { minimum?: number; maximum?: number } = {}): number | null {
  if (value == null || value === '') return null
  if (typeof value !== 'number' || !Number.isFinite(value) || value < minimum || value > maximum) throw new Error(`${where} must be a number in range`)
  return value
}

function booleanOrNull(value: unknown, where: string): boolean | null {
  if (value == null) return null
  if (typeof value !== 'boolean') throw new Error(`${where} must be a boolean`)
  return value
}

function httpUrl(value: unknown, where: string): string | null {
  if (value == null) return null
  if (typeof value !== 'string') throw new Error(`${where} must be a URL`)
  const trimmed = value.trim()
  if (!trimmed) return null
  let parsed: URL
  try { parsed = new URL(trimmed) } catch { throw new Error(`${where} is not a valid URL`) }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') throw new Error(`${where} is not an HTTP(S) URL`)
  return trimmed
}

function timeLike(value: unknown, where: string): string | null {
  const valueText = optionalText(value, where, { max: 40 })
  if (valueText === null) return null
  if (!/^(\d{2}:\d{2}(?::\d{2})?|[0-9]{4}-[0-9]{2}-[0-9]{2}T.*)/.test(valueText)) throw new Error(`${where} has an invalid time format`)
  return valueText
}

function validateRemoteGraph(value: unknown): RemoteMobilityGraph {
  const graph = row(value, 'Mobility graph')
  if (graph.graph_only !== true) throw new Error('Mobility graph is not explicitly read-only')
  const networks = Array.isArray(graph.networks) ? graph.networks.map((item, index) => {
    const itemRow = row(item, `network ${index}`)
    return { id: text(itemRow.id, `network ${index}.id`), code: text(itemRow.code, `network ${index}.code`).toLowerCase(), name: optionalText(itemRow.name, `network ${index}.name`) }
  }) : null
  if (!networks) throw new Error('Mobility graph networks must be a list')
  const networkIds = new Set<string>()
  for (const item of networks) {
    if (networkIds.has(item.id)) throw new Error(`Duplicate network id ${item.id}`)
    if (!NETWORK_CODES.has(item.code)) throw new Error(`Unsupported network code ${item.code}`)
    networkIds.add(item.id)
  }

  const lines = Array.isArray(graph.lines) ? graph.lines.map((item, index) => {
    const itemRow = row(item, `line ${index}`)
    const line = { ...itemRow,
      id: text(itemRow.id, `line ${index}.id`),
      network_id: text(itemRow.network_id, `line ${index}.network_id`),
      code: text(itemRow.code, `line ${index}.code`),
      public_name: optionalText(itemRow.public_name, `line ${index}.public_name`),
      status: text(itemRow.status, `line ${index}.status`),
      source_id: optionalText(itemRow.source_id, `line ${index}.source_id`),
    } as RemoteMobilityGraph['lines'][number]
    if (!networkIds.has(line.network_id)) throw new Error(`Line ${line.id} references unknown network ${line.network_id}`)
    if (!ACTIVE_STATUSES.has(line.status)) throw new Error(`Line ${line.id} has unsupported status ${line.status}`)
    return line
  }) : null
  if (!lines) throw new Error('Mobility graph lines must be a list')
  const lineIds = new Set(lines.map(line => line.id))
  if (lineIds.size !== lines.length) throw new Error('Mobility graph has duplicate lines')

  const referenceStops = Array.isArray(graph.reference_stops) ? graph.reference_stops.map((item, index) => {
    const itemRow = row(item, `reference stop ${index}`)
    return { id: text(itemRow.id, `reference stop ${index}.id`), canonical_name: text(itemRow.canonical_name, `reference stop ${index}.canonical_name`), aliases: stringArray(itemRow.aliases, `reference stop ${index}.aliases`) }
  }) : null
  if (!referenceStops) throw new Error('Mobility graph reference stops must be a list')
  const referenceIds = new Set(referenceStops.map(item => item.id))
  if (referenceIds.size !== referenceStops.length) throw new Error('Mobility graph has duplicate reference stops')

  const directions = Array.isArray(graph.directions) ? graph.directions.map((item, index) => {
    const itemRow = row(item, `direction ${index}`)
    return { ...itemRow,
      id: text(itemRow.id, `direction ${index}.id`),
      line_id: text(itemRow.line_id, `direction ${index}.line_id`),
      direction_code: text(itemRow.direction_code, `direction ${index}.direction_code`),
      origin_label: optionalText(itemRow.origin_label, `direction ${index}.origin_label`),
      destination_label: optionalText(itemRow.destination_label, `direction ${index}.destination_label`),
      status: text(itemRow.status, `direction ${index}.status`),
      direction_method: optionalText(itemRow.direction_method, `direction ${index}.direction_method`),
      direction_notes: optionalText(itemRow.direction_notes, `direction ${index}.direction_notes`),
    } as RemoteMobilityGraph['directions'][number]
  }) : null
  if (!directions) throw new Error('Mobility graph directions must be a list')
  const directionIds = new Set(directions.map(item => item.id))
  for (const direction of directions) {
    if (directionIds.size !== directions.length) throw new Error(`Duplicate direction id ${direction.id}`)
    if (!lineIds.has(direction.line_id)) throw new Error(`Direction ${direction.id} references unknown line ${direction.line_id}`)
    if (!ACTIVE_STATUSES.has(direction.status)) throw new Error(`Direction ${direction.id} has unsupported status ${direction.status}`)
  }

  const orderedStops = Array.isArray(graph.ordered_line_stops) ? graph.ordered_line_stops.map((item, index) => {
    const itemRow = row(item, `ordered stop ${index}`)
    const stopRow = itemRow.stop == null ? null : row(itemRow.stop, `ordered stop ${index}.stop`)
    return { ...itemRow,
      id: text(itemRow.id, `ordered stop ${index}.id`),
      direction_id: text(itemRow.direction_id, `ordered stop ${index}.direction_id`),
      stop_id: text(itemRow.stop_id, `ordered stop ${index}.stop_id`),
      stop_sequence: numberOrNull(itemRow.stop_sequence, `ordered stop ${index}.stop_sequence`, { minimum: 1, maximum: 10_000 }) ?? (() => { throw new Error(`Ordered stop ${index}.stop_sequence must be a number`) })(),
      stop: stopRow ? { id: text(stopRow.id, `ordered stop ${index}.stop.id`), canonical_name: text(stopRow.canonical_name, `ordered stop ${index}.stop.canonical_name`), aliases: stringArray(stopRow.aliases, `ordered stop ${index}.stop.aliases`) } : null,
    } as RemoteMobilityGraph['ordered_line_stops'][number]
  }) : null
  if (!orderedStops) throw new Error('Mobility graph ordered stops must be a list')
  const orderedIds = new Set(orderedStops.map(item => item.id))
  if (orderedIds.size !== orderedStops.length) throw new Error('Mobility graph has duplicate ordered stops')
  const byDirection = new Map<string, RemoteMobilityGraph['ordered_line_stops']>()
  for (const item of orderedStops) {
    if (!directionIds.has(item.direction_id)) throw new Error(`Ordered stop ${item.id} references unknown direction ${item.direction_id}`)
    if (item.stop && item.stop.id !== item.stop_id) throw new Error(`Ordered stop ${item.id} has mismatched stop ID`)
    if (!referenceIds.has(item.stop_id) && !(item.stop?.id === item.stop_id) && !item.stop) {
      if (item.stop == null) throw new Error(`Ordered stop ${item.id} references missing reference stop ${item.stop_id}`)
    }
    const group = byDirection.get(item.direction_id) ?? []
    group.push(item)
    byDirection.set(item.direction_id, group)
  }
  for (const [directionId, rows] of byDirection) {
    const sequenced = rows.sort((a, b) => a.stop_sequence - b.stop_sequence)
    const idsAtStart = sequenced.map((item) => item.stop_sequence)
    if (new Set(idsAtStart).size !== idsAtStart.length) throw new Error(`Direction ${directionId} has duplicate stop sequence`)
    if (sequenced[0].stop_sequence !== sequenced[0].stop_sequence + 0 && sequenced[0].stop_sequence <= 0) throw new Error(`Direction ${directionId} has invalid stop sequence`)
    for (let i = 1; i < sequenced.length; i++) {
      if (sequenced[i].stop_sequence !== sequenced[i - 1].stop_sequence + 1) throw new Error(`Direction ${directionId} has a missing stop sequence`)
    }
  }

  const memberships = Array.isArray(graph.stop_network_memberships) ? graph.stop_network_memberships.map((item, index) => {
    const itemRow = row(item, `stop membership ${index}`)
    const networkCodes = stringArray(itemRow.network_codes, `stop membership ${index}.network_codes`).map((code) => code.toLowerCase())
    if (!networkCodes.length) throw new Error(`Stop membership ${index} has no networks`)
    for (const code of networkCodes) if (!NETWORK_CODES.has(code)) throw new Error(`Stop membership ${index} has unsupported network ${code}`)
    return { ...itemRow,
      stop_id: text(itemRow.stop_id, `stop membership ${index}.stop_id`),
      canonical_name: optionalText(itemRow.canonical_name, `stop membership ${index}.canonical_name`),
      network_codes: networkCodes,
      line_codes: stringArray(itemRow.line_codes, `stop membership ${index}.line_codes`),
      direction_codes: stringArray(itemRow.direction_codes, `stop membership ${index}.direction_codes`),
      has_geolocation: booleanOrNull(itemRow.has_geolocation, `stop membership ${index}.has_geolocation`),
      interchange_status: text(itemRow.interchange_status, `stop membership ${index}.interchange_status`),
      physical_interchange_verified: booleanOrNull(itemRow.physical_interchange_verified, `stop membership ${index}.physical_interchange_verified`) ?? false,
    } as RemoteMobilityGraph['stop_network_memberships'][number]
  }) : null
  if (!memberships) throw new Error('Mobility graph stop memberships must be a list')
  const membershipKeys = new Set(memberships.map(item => item.stop_id))
  if (membershipKeys.size !== memberships.length) throw new Error('Mobility graph has duplicate stop memberships')
  for (const membership of memberships) {
    const stopName = membership.canonical_name ?? referenceStops.find((item) => item.id === membership.stop_id)?.canonical_name ?? orderedStops.find((item) => item.stop_id === membership.stop_id)?.stop?.canonical_name
    if (!stopName) throw new Error(`Stop membership for stop ${membership.stop_id} has no usable stop name`)
  }

  const patterns = Array.isArray(graph.service_patterns) ? graph.service_patterns.map((item, index) => {
    const itemRow = row(item, `service pattern ${index}`)
    const headwayMin = numberOrNull(itemRow.headway_min_minutes ?? itemRow.headway_minutes, `service pattern ${index}.headway.min`, { minimum: 1, maximum: 24 * 60 })
    const headwayMax = numberOrNull(itemRow.headway_max_minutes, `service pattern ${index}.headway.max`, { minimum: 1, maximum: 24 * 60 })
    if (headwayMin === null && headwayMax === null) throw new Error(`Service pattern ${index} has no cadence`)
    if (headwayMin !== null && headwayMax !== null && headwayMin > headwayMax) throw new Error(`Service pattern ${index} has min greater than max cadence`)
    const expectedWait = numberOrNull(itemRow.expected_wait_minutes, `service pattern ${index}.expected_wait`, { minimum: 0, maximum: 24 * 60 })
    const start = timeLike(itemRow.service_start_earliest, `service pattern ${index}.start.earliest`)
    const startLatest = timeLike(itemRow.service_start_latest, `service pattern ${index}.start.latest`)
    const end = timeLike(itemRow.service_end_earliest, `service pattern ${index}.end.earliest`)
    const endLatest = timeLike(itemRow.service_end_latest, `service pattern ${index}.end.latest`)
    if (start !== null && startLatest !== null && start > startLatest) throw new Error(`Service pattern ${index} has start bounds out of order`)
    if (end !== null && endLatest !== null && end > endLatest) throw new Error(`Service pattern ${index} has end bounds out of order`)
    return { ...itemRow,
      id: text(itemRow.id, `service pattern ${index}.id`),
      direction_id: text(itemRow.direction_id, `service pattern ${index}.direction_id`),
      pattern_type: text(itemRow.pattern_type, `service pattern ${index}.pattern_type`),
      period_label: optionalText(itemRow.period_label, `service pattern ${index}.period_label`),
      service_start: timeLike(itemRow.service_start, `service pattern ${index}.service_start`),
      service_end: timeLike(itemRow.service_end, `service pattern ${index}.service_end`),
      headway_minutes: numberOrNull(itemRow.headway_minutes, `service pattern ${index}.headway_minutes`, { minimum: 1, maximum: 24 * 60 }),
      headway_min_minutes: headwayMin,
      headway_max_minutes: headwayMax,
      expected_wait_minutes: expectedWait,
      service_start_earliest: start,
      service_start_latest: startLatest,
      service_end_earliest: end,
      service_end_latest: endLatest,
      status: text(itemRow.status, `service pattern ${index}.status`),
      notes: optionalText(itemRow.notes, `service pattern ${index}.notes`),
    } as RemoteMobilityGraph['service_patterns'][number]
  }) : null
  if (!patterns) throw new Error('Mobility graph service patterns must be a list')
  const patternIds = new Set(patterns.map(item => item.id))
  if (patternIds.size !== patterns.length) throw new Error('Mobility graph has duplicate service patterns')
  for (const pattern of patterns) {
    if (!directionIds.has(pattern.direction_id)) throw new Error(`Service pattern ${pattern.id} references unknown direction ${pattern.direction_id}`)
    if (!ACTIVE_STATUSES.has(pattern.status)) throw new Error(`Service pattern ${pattern.id} has unsupported status ${pattern.status}`)
  }

  const transfers = Array.isArray(graph.transfers) ? graph.transfers.map((item, index) => {
    const itemRow = row(item, `transfer ${index}`)
    const distance = numberOrNull(itemRow.walking_distance_m, `transfer ${index}.distance`, { minimum: 0, maximum: 100_000 })
    const duration = numberOrNull(itemRow.walking_duration_seconds, `transfer ${index}.duration`, { minimum: 0, maximum: 100_000 })
    return { ...itemRow,
      id: text(itemRow.id, `transfer ${index}.id`),
      from_stop_id: text(itemRow.from_stop_id, `transfer ${index}.from_stop_id`),
      to_stop_id: text(itemRow.to_stop_id, `transfer ${index}.to_stop_id`),
      walking_distance_m: distance,
      walking_duration_seconds: duration,
      accessibility_status: optionalText(itemRow.accessibility_status, `transfer ${index}.accessibility_status`),
      status: text(itemRow.status, `transfer ${index}.status`),
      label: optionalText(itemRow.label, `transfer ${index}.label`),
      notes: optionalText(itemRow.notes, `transfer ${index}.notes`),
      from_stop: itemRow.from_stop == null ? null : (() => {
        const itemRowStop = row(itemRow.from_stop, `transfer ${index}.from_stop`)
        return { id: text(itemRowStop.id, `transfer ${index}.from_stop.id`), canonical_name: text(itemRowStop.canonical_name, `transfer ${index}.from_stop.canonical_name`) }
      })(),
      to_stop: itemRow.to_stop == null ? null : (() => {
        const itemRowStop = row(itemRow.to_stop, `transfer ${index}.to_stop`)
        return { id: text(itemRowStop.id, `transfer ${index}.to_stop.id`), canonical_name: text(itemRowStop.canonical_name, `transfer ${index}.to_stop.canonical_name`) }
      })(),
    } as RemoteMobilityGraph['transfers'][number]
  }) : null
  if (!transfers) throw new Error('Mobility graph transfers must be a list')
  const transferIds = new Set(transfers.map(item => item.id))
  if (transferIds.size !== transfers.length) throw new Error('Mobility graph has duplicate transfers')
  const acceptedStopIds = new Set([...referenceIds, ...new Set(orderedStops.map(item => item.stop_id))])
  for (const transfer of transfers) {
    if (!acceptedStopIds.has(transfer.from_stop_id)) throw new Error(`Transfer ${transfer.id} cites unknown from stop ${transfer.from_stop_id}`)
    if (!acceptedStopIds.has(transfer.to_stop_id)) throw new Error(`Transfer ${transfer.id} cites unknown to stop ${transfer.to_stop_id}`)
    if (!TRANSFER_STATUSES.has(transfer.status)) throw new Error(`Transfer ${transfer.id} has unsupported status ${transfer.status}`)
    if (transfer.from_stop?.id && transfer.from_stop.id !== transfer.from_stop_id) throw new Error(`Transfer ${transfer.id} has mismatched from stop`)
    if (transfer.to_stop?.id && transfer.to_stop.id !== transfer.to_stop_id) throw new Error(`Transfer ${transfer.id} has mismatched to stop`)
  }

  const sources = Array.isArray(graph.mobility_sources) ? graph.mobility_sources.map((item, index) => {
    const itemRow = row(item, `source ${index}`)
    const url = httpUrl(itemRow.url, `source ${index}.url`)
    if (!url && !optionalText(itemRow.name, `source ${index}.name`)) throw new Error(`Source ${index} needs a name or URL`)
    return { ...itemRow,
      id: text(itemRow.id, `source ${index}.id`),
      name: text(itemRow.name, `source ${index}.name`),
      url,
      reliability_level: optionalText(itemRow.reliability_level, `source ${index}.reliability_level`),
    } as RemoteMobilityGraph['mobility_sources'][number]
  }) : null
  if (!sources) throw new Error('Mobility graph sources must be a list')
  const sourceIds = new Set(sources.map(item => item.id))
  if (sourceIds.size !== sources.length) throw new Error('Mobility graph has duplicate sources')
  for (const line of lines) {
    if (line.source_id && !sourceIds.has(line.source_id)) throw new Error(`Line ${line.id} references unknown source ${line.source_id}`)
  }

  const assertions = graph.data_assertions == null ? [] : graph.data_assertions
  if (!Array.isArray(assertions)) throw new Error('Mobility graph assertions must be a list')

  return {
    generated_at: optionalText(graph.generated_at, 'Mobility graph generated_at', { max: 80 }) ?? new Date().toISOString(),
    graph_only: true,
    networks,
    lines,
    directions,
    ordered_line_stops: orderedStops,
    reference_stops: referenceStops,
    stop_network_memberships: memberships,
    service_patterns: patterns,
    transfers,
    data_assertions: assertions,
    mobility_sources: sources,
  }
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

    const outbound = documentaryDirections(graph, line.id).find(d => d.valid && !d.isReturn)
    if (!outbound) return []
    const { stops, direction } = outbound
    const origin = direction.origin_label ?? stops[0]
    const destination = direction.destination_label ?? stops[stops.length - 1]
    const source = graph.mobility_sources.find((item) => item.id === line.source_id)
    const sourceUrl = source?.url ?? ''
    if (!origin || !destination || !sourceUrl) return []

    return [{
      network,
      code: line.code,
      origin,
      destination,
      waypoints: stops,
      sourceUrl,
      detailSourceUrl: sourceUrl,
      consultedAt: '',
      publishedAt: null,
      note: 'Parcours documentaire à confirmer auprès de l’opérateur.',
    } as BusLine]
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
    generated_at: graphs.map((graph) => graph.generated_at).sort().slice(-1)[0] ?? new Date().toISOString(),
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

function completeGraph(graph: unknown): graph is RemoteMobilityGraph {
  try {
    validateRemoteGraph(graph)
    return true
  } catch {
    return false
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
    const graph = await response.json() as unknown
    return validateRemoteGraph(graph)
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
    if (!cached || !Number.isFinite(cached.savedAt) || cached.savedAt > Date.now()
        || Date.now() - cached.savedAt >= CACHE_MAX_AGE_MS || !completeGraph(cached.graph)) return null
    return { graph: cached.graph, candidateLines: deriveCandidateLines(cached.graph, localKeys) }
  } catch {
    return null
  }
}

/** Synchronise les séquences DDD/AFTU, les retours, fréquences et correspondances candidates. */
export async function refreshSupabaseGraph(
  config: { endpoint: string; publishableKey: string },
  fetcher: typeof fetch = fetch,
  localKeys: ReadonlySet<string> = new Set(),
): Promise<{ ok: boolean; networks: number; lines: number; directions: number; stops: number; graph?: RemoteMobilityGraph; candidateLines?: BusLine[] }> {
  const results = await Promise.allSettled(
    NETWORKS_TO_SYNC.map((network) => fetchNetworkGraph(network, fetcher, config)),
  )
  const graphs = results
    .filter((result): result is PromiseFulfilledResult<RemoteMobilityGraph> => result.status === 'fulfilled')
    .map((result) => result.value)

  if (!graphs.length) return { ok: false, networks: 0, lines: 0, directions: 0, stops: 0 }

  const merged = mergeGraphs(graphs)
  const candidateLines = deriveCandidateLines(merged, localKeys)
  try {
    await writeCache(merged)
  } catch {
    // IndexedDB reste facultatif ; le graphe en mémoire est déjà utilisable.
  }

  return {
    ok: true,
    networks: merged.networks.length,
    lines: merged.lines.length,
    directions: merged.directions.length,
    stops: merged.ordered_line_stops.length,
    graph: merged,
    candidateLines,
  }
}

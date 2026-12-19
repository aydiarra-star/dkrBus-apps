import type { RemoteMobilityGraph } from '../domain/mobilityKnowledge'
import { documentaryDirections } from '../domain/documentaryGraph'

export type CandidateEndpoint =
  | { stopId: string }
  | { name: string }

export type CandidateTransferKind = 'same-stop-identity' | 'same-name-unverified' | 'documented-transfer'

export interface CandidateBusServicePattern {
  patternType: string
  periodLabel: string | null
  serviceStart: string | null
  serviceStartEarliest: string | null
  serviceStartLatest: string | null
  serviceEnd: string | null
  serviceEndEarliest: string | null
  serviceEndLatest: string | null
  headwayMinMinutes: number | null
  headwayMaxMinutes: number | null
  expectedWaitMinutes: number | null
  status: 'candidate' | 'verified'
}

export interface CandidateBusRide {
  kind: 'ride'
  networkCode: string
  lineCode: string
  lineRecordId: string
  directionCode: string
  directionMethod: string
  directionRecordId: string
  directionStatus: 'candidate' | 'verified'
  fromStopId: string
  fromStopName: string
  toStopId: string
  toStopName: string
  /** A known adjacent pair in one uninterrupted documentary segment. */
  sequenceStatus: 'documented-contiguous'
  sourceStatus: 'candidate' | 'verified'
  /** Explicit service evidence attached to this direction; never inferred from another line or direction. */
  servicePatterns: CandidateBusServicePattern[]
}

export interface CandidateBusTransfer {
  kind: 'transfer'
  transferKind: CandidateTransferKind
  fromStopId: string
  fromStopName: string
  toStopId: string
  toStopName: string
  status: 'candidate' | 'verified'
  /** Null means the source did not provide a defensible value. */
  walkingMeters: number | null
  walkingSeconds: number | null
  explanation: string
}

export type CandidateBusLeg = CandidateBusRide | CandidateBusTransfer

export { groupCandidateBusLegs } from './candidateBusPresentation'

export interface CandidateBusJourney {
  status: 'candidate'
  legs: CandidateBusLeg[]
  lineChanges: number
  /** No departure, waiting, ride or total duration is fabricated. */
  departureAt: null
  waitingSeconds: null
  rideSeconds: null
  walkingSeconds: null
  totalSeconds: null
  warnings: string[]
}

export interface CandidateBusPlan {
  status: 'candidate' | 'unavailable' | 'ambiguous'
  journeys: CandidateBusJourney[]
  message: string
  unresolvedEndpointIds?: string[]
}

interface StopNode {
  id: string
  name: string
  networkCode: string
  lineCode: string
  lineRecordId: string
  directionCode: string
  directionRecordId: string
  sourceStatus: 'candidate' | 'verified'
}
interface Edge {
  from: string
  to: string
  fromContext: string | null
  toContext: string | null
  leg: CandidateBusLeg
}

function publicNetworkCode(code: string): string {
  return code === 'aftu' || code === 'tata' ? 'aftu_tata' : code
}

function samePublicLine(from: StopNode, to: StopNode): boolean {
  return publicNetworkCode(from.networkCode) === publicNetworkCode(to.networkCode)
    && from.lineCode === to.lineCode
}

function normalizeName(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[’']/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim()
}

function endpointIds(graph: RemoteMobilityGraph, endpoint: CandidateEndpoint): string[] {
  if ('stopId' in endpoint) return graph.reference_stops.some(s => s.id === endpoint.stopId) ? [endpoint.stopId] : []
  const query = normalizeName(endpoint.name)
  if (!query) return []
  return graph.reference_stops.filter(stop =>
    normalizeName(stop.canonical_name) === query
      || (stop.aliases ?? []).some(alias => normalizeName(alias) === query),
  ).map(stop => stop.id)
}

function servicePatternsForDirection(graph: RemoteMobilityGraph, directionId: string): CandidateBusServicePattern[] {
  return graph.service_patterns
    .filter(pattern => pattern.direction_id === directionId && (pattern.status === 'candidate' || pattern.status === 'verified'))
    .map(pattern => ({
      patternType: pattern.pattern_type,
      periodLabel: pattern.period_label ?? null,
      serviceStart: pattern.service_start ?? null,
      serviceStartEarliest: pattern.service_start_earliest ?? null,
      serviceStartLatest: pattern.service_start_latest ?? null,
      serviceEnd: pattern.service_end ?? null,
      serviceEndEarliest: pattern.service_end_earliest ?? null,
      serviceEndLatest: pattern.service_end_latest ?? null,
      headwayMinMinutes: Number.isFinite(pattern.headway_min_minutes) && (pattern.headway_min_minutes ?? 0) > 0
        ? pattern.headway_min_minutes! : Number.isFinite(pattern.headway_minutes) && (pattern.headway_minutes ?? 0) > 0
          ? pattern.headway_minutes! : null,
      headwayMaxMinutes: Number.isFinite(pattern.headway_max_minutes) && (pattern.headway_max_minutes ?? 0) > 0
        ? pattern.headway_max_minutes! : Number.isFinite(pattern.headway_minutes) && (pattern.headway_minutes ?? 0) > 0
          ? pattern.headway_minutes! : null,
      expectedWaitMinutes: Number.isFinite(pattern.expected_wait_minutes) && (pattern.expected_wait_minutes ?? -1) >= 0
        ? pattern.expected_wait_minutes! : null,
      status: pattern.status as 'candidate' | 'verified',
    }))
    .filter(pattern => pattern.headwayMinMinutes !== null || pattern.headwayMaxMinutes !== null || pattern.expectedWaitMinutes !== null || pattern.serviceStart !== null || pattern.serviceStartEarliest !== null || pattern.serviceStartLatest !== null || pattern.serviceEnd !== null || pattern.serviceEndEarliest !== null || pattern.serviceEndLatest !== null)
    .sort((a, b) => Number(a.status !== 'verified') - Number(b.status !== 'verified'))
}

function buildEdges(graph: RemoteMobilityGraph, allowedNetworkCodes?: ReadonlySet<string>): Edge[] {
  const edges: Edge[] = []
  const networkById = new Map(graph.networks.map(n => [n.id, n.code]))
  const stopNames = new Map(graph.reference_stops.map(s => [s.id, s.canonical_name]))

  for (const line of graph.lines) {
    const networkCode = networkById.get(line.network_id)
    if (!networkCode || !['ddd', 'aftu', 'tata', 'ter', 'brt'].includes(networkCode) || (allowedNetworkCodes && !allowedNetworkCodes.has(networkCode))) continue
    if (!['candidate', 'verified'].includes(line.status)) continue
    for (const entry of documentaryDirections(graph, line.id)) {
      if (!['candidate', 'verified'].includes(entry.direction.status)) continue
      // A direction cannot elevate an unverified line to a verified ride.
      // Both the line record and its independently documented direction must
      // be verified before the ride evidence is considered verified.
      const legEvidenceStatus = line.status === 'verified' && entry.direction.status === 'verified'
        ? 'verified' as const : 'candidate' as const
      // Only consecutive calls inside each preserved segment become ride edges.
      // No edge is ever created across a missing or ambiguous sequence rank.
      for (const segment of entry.segments) {
        for (let i = 0; i + 1 < segment.stopIds.length; i += 1) {
          const fromStopId = segment.stopIds[i]
          const toStopId = segment.stopIds[i + 1]
          const fromStopName = stopNames.get(fromStopId) ?? segment.stops[i]
          const toStopName = stopNames.get(toStopId) ?? segment.stops[i + 1]
          const context = [networkCode, line.id, entry.direction.id].join(':')
          edges.push({
            from: fromStopId,
            to: toStopId,
            fromContext: context,
            toContext: context,
            leg: {
              kind: 'ride',
              networkCode,
              lineCode: line.code,
              lineRecordId: line.id,
              directionCode: entry.direction.direction_code,
              directionMethod: entry.direction.direction_method ?? 'unknown',
              directionRecordId: entry.direction.id,
              directionStatus: entry.direction.status as 'candidate' | 'verified',
              fromStopId,
              fromStopName,
              toStopId,
              toStopName,
              sequenceStatus: 'documented-contiguous',
              sourceStatus: legEvidenceStatus,
              servicePatterns: servicePatternsForDirection(graph, entry.direction.id),
            },
          })
        }
      }
    }
  }

  // A shared canonical stop identity is a useful interchange candidate,
  // but does not prove that the passenger can physically change there.
  const callsByStop = new Map<string, StopNode[]>()
  for (const edge of edges) {
    if (edge.leg.kind !== 'ride') continue
    for (const [id, name] of [[edge.leg.fromStopId, edge.leg.fromStopName], [edge.leg.toStopId, edge.leg.toStopName]]) {
      const node: StopNode = {
        id, name, networkCode: edge.leg.networkCode, lineCode: edge.leg.lineCode,
        lineRecordId: edge.leg.lineRecordId, directionCode: edge.leg.directionCode,
        directionRecordId: edge.leg.directionRecordId, sourceStatus: edge.leg.sourceStatus,
      }
      const list = callsByStop.get(id) ?? []
      if (!list.some(item => item.networkCode === node.networkCode && item.lineRecordId === node.lineRecordId && item.directionRecordId === node.directionRecordId)) list.push(node)
      callsByStop.set(id, list)
    }
  }
  // Explicit transfer records are stronger than name matching. They are
  // directional: never synthesize the reverse edge unless the source contains it.
  // Keep their source status and any supplied walking metrics intact.
  for (const transfer of graph.transfers) {
    if (!['candidate', 'verified'].includes(transfer.status)) continue
    const fromCalls = callsByStop.get(transfer.from_stop_id) ?? []
    const toCalls = callsByStop.get(transfer.to_stop_id) ?? []
    // A transfer row stores stop IDs but not the network context at either end.
    // If one endpoint is shared by several networks, applying the row to every
    // context would fabricate connections (e.g. TER Colobane -> BRT as AFTU).
    if (new Set(fromCalls.map(call => call.networkCode)).size !== 1
      || new Set(toCalls.map(call => call.networkCode)).size !== 1) continue
    for (const from of fromCalls) for (const to of toCalls) {
      const fromContext = [from.networkCode, from.lineRecordId, from.directionRecordId].join(':')
      const toContext = [to.networkCode, to.lineRecordId, to.directionRecordId].join(':')
      if (fromContext === toContext || samePublicLine(from, to)) continue
      edges.push({
        from: transfer.from_stop_id,
        to: transfer.to_stop_id,
        fromContext,
        toContext,
        leg: {
          kind: 'transfer',
          transferKind: 'documented-transfer',
          fromStopId: transfer.from_stop_id,
          fromStopName: stopNames.get(transfer.from_stop_id) ?? transfer.from_stop?.canonical_name ?? from.name,
          toStopId: transfer.to_stop_id,
          toStopName: stopNames.get(transfer.to_stop_id) ?? transfer.to_stop?.canonical_name ?? to.name,
          status: transfer.status as 'candidate' | 'verified',
          walkingMeters: transfer.status === 'verified' && Number.isFinite(transfer.walking_distance_m) && (transfer.walking_distance_m ?? -1) >= 0 ? transfer.walking_distance_m! : null,
          walkingSeconds: transfer.status === 'verified' && Number.isFinite(transfer.walking_duration_seconds) && (transfer.walking_duration_seconds ?? -1) >= 0 ? transfer.walking_duration_seconds! : null,
          explanation: transfer.label?.trim() || 'Correspondance issue du référentiel ; conditions d’accès à vérifier selon son statut.',
        },
      })
    }
  }

  for (const [stopId, calls] of callsByStop) {
    const names = new Set(calls.map(c => c.name))
    if (calls.length < 2 || names.size !== 1) continue
    for (const from of calls) for (const to of calls) {
      const fromContext = [from.networkCode, from.lineRecordId, from.directionRecordId].join(':')
      const toContext = [to.networkCode, to.lineRecordId, to.directionRecordId].join(':')
      if (fromContext === toContext || samePublicLine(from, to)) continue
      edges.push({
        from: stopId,
        to: stopId,
        fromContext,
        toContext,
        leg: {
          kind: 'transfer',
          transferKind: 'same-stop-identity',
          fromStopId: stopId,
          fromStopName: from.name,
          toStopId: stopId,
          toStopName: to.name,
          status: 'candidate',
          walkingMeters: null,
          walkingSeconds: null,
          explanation: 'Même identité d’arrêt dans le graphe ; accès et correspondance physique non vérifiés.',
        },
      })
    }
  }

  // Same-name/different-ID matches are surfaced as weaker candidates only.
  // They never become confirmed edges and carry no walking geometry or time.
  const nodesByName = new Map<string, StopNode[]>()
  for (const nodes of callsByStop.values()) for (const node of nodes) {
    const key = normalizeName(node.name)
    if (!key) continue
    const list = nodesByName.get(key) ?? []
    if (!list.some(item => item.id === node.id && item.networkCode === node.networkCode && item.lineRecordId === node.lineRecordId && item.directionRecordId === node.directionRecordId)) list.push(node)
    nodesByName.set(key, list)
  }
  for (const [name, nodes] of nodesByName) {
    // Generic labels are not identities. Matching "Arrêt de bus" across
    // unrelated lines would manufacture attractive but meaningless transfers.
    if (['arret de bus', 'arret', 'bus stop', 'stop', 'station', 'terminus'].includes(name)) continue
    const uniqueIds = [...new Set(nodes.map(n => n.id))]
    if (uniqueIds.length < 2) continue
    for (const from of nodes) for (const to of nodes) {
      const fromContext = [from.networkCode, from.lineRecordId, from.directionRecordId].join(':')
      const toContext = [to.networkCode, to.lineRecordId, to.directionRecordId].join(':')
      if (from.id === to.id || fromContext === toContext || samePublicLine(from, to)) continue
      edges.push({
        from: from.id,
        to: to.id,
        fromContext: [from.networkCode, from.lineRecordId, from.directionRecordId].join(':'),
        toContext: [to.networkCode, to.lineRecordId, to.directionRecordId].join(':'),
        leg: {
          kind: 'transfer',
          transferKind: 'same-name-unverified',
          fromStopId: from.id,
          fromStopName: from.name,
          toStopId: to.id,
          toStopName: to.name,
          status: 'candidate',
          walkingMeters: null,
          walkingSeconds: null,
          explanation: 'Noms identiques mais identités distinctes : homonyme possible, lieu et cheminement à vérifier.',
        },
      })
    }
  }
  return edges
}

/**
 * Topology-only bus journey search. It preserves contiguous source segments,
 * offers explicit candidate transfers, and never invents timetable or walking
 * metrics. This planner is intentionally separate from the confirmed timed
 * passenger router.
 */
export function planCandidateBusJourneys(
  graph: RemoteMobilityGraph,
  from: CandidateEndpoint,
  to: CandidateEndpoint,
  options: { maxChanges?: number; maxJourneys?: number; maxExpandedStates?: number; networkCodes?: readonly string[] } = {},
): CandidateBusPlan {
  const origins = endpointIds(graph, from)
  const destinations = new Set(endpointIds(graph, to))
  if (!origins.length || !destinations.size) {
    return { status: 'unavailable', journeys: [], message: 'Arrêt absent du référentiel documentaire.' }
  }
  if (origins.length > 1 || destinations.size > 1) {
    return {
      status: 'ambiguous',
      journeys: [],
      message: 'Plusieurs arrêts portent ce nom. Sélectionnez une identité d’arrêt pour éviter une correspondance erronée.',
      unresolvedEndpointIds: [...new Set([...origins, ...destinations])],
    }
  }
  if (origins[0] === [...destinations][0]) {
    return { status: 'unavailable', journeys: [], message: 'Le départ et l’arrivée désignent le même arrêt.' }
  }

  const maxChanges = Math.max(0, Math.min(4, options.maxChanges ?? 2))
  const maxJourneys = Math.max(1, Math.min(10, options.maxJourneys ?? 5))
  // Explore beyond the display limit so an early, short transfer path cannot hide a later direct route.
  const maxExpandedStates = Math.max(100, Math.min(50_000, options.maxExpandedStates ?? 20_000))
  const allowedNetworkCodes = options.networkCodes ? new Set(options.networkCodes.filter(code => ['ddd', 'aftu', 'tata', 'ter', 'brt'].includes(code))) : undefined
  const edges = buildEdges(graph, allowedNetworkCodes)
  const adjacency = new Map<string, Edge[]>()
  for (const edge of edges) {
    const list = adjacency.get(edge.from) ?? []
    list.push(edge)
    adjacency.set(edge.from, list)
  }

  type State = { stopId: string; context: string | null; legs: CandidateBusLeg[]; changes: number; visited: Set<string> }
  const startKey = origins[0] + '|*'
  const queue: State[] = [{ stopId: origins[0], context: null, legs: [], changes: 0, visited: new Set([startKey]) }]
  const found: CandidateBusJourney[] = []
  const signatures = new Set<string>()
  let expandedStates = 0
  let queueCursor = 0
  // Avoid Array.shift(): it reindexes the remaining frontier on every expansion.
  while (queueCursor < queue.length && expandedStates < maxExpandedStates) {
    const state = queue[queueCursor++]!
    expandedStates += 1
    if (destinations.has(state.stopId) && state.legs.length) {
      const signature = JSON.stringify(state.legs.map(leg => leg.kind === 'ride'
        ? ['ride', publicNetworkCode(leg.networkCode), leg.lineCode, leg.directionCode, leg.fromStopId, leg.toStopId]
        : ['transfer', leg.transferKind, leg.fromStopId, leg.toStopId]))
      if (!signatures.has(signature)) {
        signatures.add(signature)
        found.push({
          status: 'candidate',
          legs: state.legs,
          lineChanges: state.changes,
          departureAt: null,
          waitingSeconds: null,
          rideSeconds: null,
          walkingSeconds: null,
          totalSeconds: null,
          warnings: [
            'Parcours topologique candidat, pas un service horaire confirmé.',
            'Départs, attentes et durées à bord non calculés faute de données suffisantes.',
            state.legs.some(leg => leg.kind === 'transfer' && leg.status === 'candidate')
              ? 'Les correspondances candidates et leurs accès physiques restent à vérifier.'
              : 'Vérifier les conditions d’accès et d’accessibilité propres aux correspondances documentées.',
          ],
        })
      }
      continue
    }
    for (const edge of adjacency.get(state.stopId) ?? []) {
      if (state.context !== null && edge.fromContext !== state.context) continue
      if (state.context === null && edge.leg.kind === 'transfer') continue
      const isTransfer = edge.leg.kind === 'transfer'
      const changes = state.changes + (isTransfer ? 1 : 0)
      if (changes > maxChanges) continue
      const context = edge.toContext
      const nextKey = edge.to + '|' + (context ?? '*')
      if (state.visited.has(nextKey)) continue
      const visited = new Set(state.visited)
      visited.add(nextKey)
      queue.push({ stopId: edge.to, context, legs: [...state.legs, edge.leg], changes, visited })
    }
  }

  const searchTruncated = queueCursor < queue.length
  const rankJourney = (journey: CandidateBusJourney) => {
    const candidateTransfers = journey.legs.filter(leg => leg.kind === 'transfer' && leg.status !== 'verified').length
    const unverifiedRideDirections = journey.legs.filter(leg => leg.kind === 'ride' && leg.sourceStatus !== 'verified').length
    const stableKey = JSON.stringify(journey.legs.map(leg => leg.kind === 'ride'
      ? ['ride', publicNetworkCode(leg.networkCode), leg.lineRecordId, leg.directionRecordId, leg.fromStopId, leg.toStopId]
      : ['transfer', leg.transferKind, leg.fromStopId, leg.toStopId]))
    return { changes: journey.lineChanges, candidateTransfers, unverifiedRideDirections, stableKey }
  }
  found.sort((a, b) => {
    const left = rankJourney(a)
    const right = rankJourney(b)
    return left.changes - right.changes
      || left.candidateTransfers - right.candidateTransfers
      || left.unverifiedRideDirections - right.unverifiedRideDirections
      || left.stableKey.localeCompare(right.stableKey)
  })
  const journeys = found.slice(0, maxJourneys).map(journey => searchTruncated
    ? { ...journey, warnings: [...journey.warnings, 'Recherche partielle : limite de sécurité atteinte ; d’autres alternatives peuvent exister.'] }
    : journey)

  return journeys.length
    ? {
      status: 'candidate',
      journeys,
      message: searchTruncated
        ? 'Parcours candidats trouvés dans une recherche bornée ; d’autres alternatives peuvent exister. Horaires et durées absents restent inconnus.'
        : 'Parcours calculés à partir des segments et correspondances documentés ; les horaires ou durées absents restent inconnus.',
    }
    : { status: 'unavailable', journeys: [], message: searchTruncated
      ? 'Limite de recherche atteinte avant de trouver un parcours ; résultat non concluant.'
      : 'Aucun chemin topologique candidat trouvé dans les segments actuellement documentés et les correspondances publiées.' }
}

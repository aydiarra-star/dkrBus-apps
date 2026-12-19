import { describe, expect, it } from 'vitest'
import type { RemoteMobilityGraph } from '../domain/mobilityKnowledge'
import { groupCandidateBusLegs, planCandidateBusJourneys } from './candidateBusTopology'
import { documentaryDirections } from '../domain/documentaryGraph'
import hubGraphSnapshot from './fixtures/production-priority-hubs-candidate-graph.json'

const graph = hubGraphSnapshot as unknown as RemoteMobilityGraph
const lineById = new Map(graph.lines.map(line => [line.id, line]))
const networkById = new Map(graph.networks.map(network => [network.id, network.code]))
const callsByDirection = new Map<string, RemoteMobilityGraph['ordered_line_stops']>()

for (const direction of graph.directions) {
  callsByDirection.set(direction.id, graph.ordered_line_stops
    .filter(call => call.direction_id === direction.id)
    .sort((a, b) => a.stop_sequence - b.stop_sequence))
}

function contiguousWindow(hub: string, networkCode: string, directionMethod: 'source_documented' | 'reverse_derived' = 'source_documented', avoidAdjacentStopId?: string) {
  const hubStop = graph.reference_stops.find(stop => stop.canonical_name === hub)
  if (!hubStop) throw new Error(`Missing production hub: ${hub}`)

  const directions = graph.directions
    .filter(direction => {
      const line = lineById.get(direction.line_id)
      return line
        && networkById.get(line.network_id) === networkCode
        && line.status === 'candidate'
        && direction.status === 'candidate'
        && direction.direction_method === directionMethod
    })
    .sort((a, b) => {
      const left = lineById.get(a.line_id)!.code
      const right = lineById.get(b.line_id)!.code
      return left.localeCompare(right, 'fr', { numeric: true })
    })

  for (const direction of directions) {
    const documentary = documentaryDirections(graph, direction.line_id)
      .find(entry => entry.direction.id === direction.id)
    const segment = documentary?.segments.find(candidate => {
      const index = candidate.stopIds.indexOf(hubStop.id)
      return index > 0 && index < candidate.stopIds.length - 1
        && candidate.stopIds[index + 1] !== avoidAdjacentStopId
    })
    if (!segment) continue
    const index = segment.stopIds.indexOf(hubStop.id)
    return {
      direction,
      line: lineById.get(direction.line_id)!,
      previousStopId: segment.stopIds[index - 1],
      hubStopId: segment.stopIds[index],
      nextStopId: segment.stopIds[index + 1],
    }
  }

  throw new Error(`No ${directionMethod} contiguous ${networkCode} window at ${hub}`)
}

const scenarios = [
  ['Keur Mbaye Fall', 'aftu', 'ter', 'source_documented'],
  ['Keur Mbaye Fall', 'aftu', 'ddd', 'source_documented'],
  ['Colobane', 'aftu', 'ter', 'source_documented'],
  ['Colobane', 'aftu', 'ddd', 'source_documented'],
  ['Croisement 22', 'aftu', 'brt', 'source_documented'],
  ['Croisement 22', 'aftu', 'ddd', 'source_documented'],
  ['Khar Yalla', 'aftu', 'brt', 'source_documented'],
  ['Khar Yalla', 'aftu', 'ddd', 'source_documented'],
  ['Bargny', 'aftu', 'ter', 'source_documented'],
  ['Bargny', 'aftu', 'ddd', 'source_documented'],
  ['Gueule Tapée', 'aftu', 'brt', 'source_documented'],
  ['Gueule Tapée', 'aftu', 'ddd', 'source_documented'],
  ['Keur Mbaye Fall', 'aftu', 'ter', 'reverse_derived'],
  ['Keur Mbaye Fall', 'aftu', 'ddd', 'reverse_derived'],
  ['Colobane', 'aftu', 'ter', 'reverse_derived'],
  ['Colobane', 'aftu', 'ddd', 'reverse_derived'],
  ['Croisement 22', 'aftu', 'brt', 'reverse_derived'],
  ['Croisement 22', 'aftu', 'ddd', 'reverse_derived'],
  ['Khar Yalla', 'aftu', 'brt', 'reverse_derived'],
  ['Khar Yalla', 'aftu', 'ddd', 'reverse_derived'],
  ['Bargny', 'aftu', 'ter', 'reverse_derived'],
  ['Bargny', 'aftu', 'ddd', 'reverse_derived'],
  ['Gueule Tapée', 'aftu', 'brt', 'reverse_derived'],
  ['Gueule Tapée', 'aftu', 'ddd', 'reverse_derived'],
] as const

describe('candidate routing on the six priority hubs from a read-only production snapshot', () => {
  it.each(scenarios)('%s: %s → %s (%s) remains a candidate-only connection', (hub, fromNetwork, toNetwork, directionMethod) => {
    const from = contiguousWindow(hub, fromNetwork, directionMethod)
    const to = contiguousWindow(hub, toNetwork, directionMethod, from.previousStopId)
    expect(from.hubStopId).toBe(to.hubStopId)
    expect(from.previousStopId).not.toBe(to.nextStopId)

    const plan = planCandidateBusJourneys(
      graph,
      { stopId: from.previousStopId },
      { stopId: to.nextStopId },
      { networkCodes: [fromNetwork, toNetwork], maxChanges: 1, maxJourneys: 10 },
    )

    // These two production combinations currently have no traversable candidate path.
    // Keep that limitation explicit instead of weakening the route assertion or inventing a transfer.
    const knownTopologyGaps = new Set([
      'Croisement 22|aftu|ddd|source_documented',
      'Khar Yalla|aftu|ddd|reverse_derived',
    ])
    const scenarioKey = `${hub}|${fromNetwork}|${toNetwork}|${directionMethod}`
    if (knownTopologyGaps.has(scenarioKey)) {
      expect(plan.status).toBe('unavailable')
      expect(plan.journeys).toHaveLength(0)
      expect(plan.message).toMatch(/Aucun chemin topologique candidat|Limite de recherche/)
      return
    }

    expect(plan.status).toBe('candidate')
    const journey = plan.journeys.find(item => {
      const rides = item.legs.filter(leg => leg.kind === 'ride')
      const transfers = item.legs.filter(leg => leg.kind === 'transfer')
      return rides.some(leg => leg.lineRecordId === from.line.id && leg.directionRecordId === from.direction.id)
        && rides.some(leg => leg.lineRecordId === to.line.id && leg.directionRecordId === to.direction.id)
        && transfers.some(leg => leg.transferKind === 'same-stop-identity'
          && leg.fromStopId === from.hubStopId && leg.toStopId === from.hubStopId)
    })
    expect(journey).toBeDefined()
    expect(journey?.lineChanges).toBe(1)
    expect(journey?.departureAt).toBeNull()
    expect(journey?.waitingSeconds).toBeNull()
    expect(journey?.rideSeconds).toBeNull()
    expect(journey?.walkingSeconds).toBeNull()
    expect(journey?.totalSeconds).toBeNull()

    const rides = journey!.legs.filter(leg => leg.kind === 'ride')
    expect(rides.every(leg => leg.sourceStatus === 'candidate')).toBe(true)
    expect(rides.every(leg => leg.directionStatus === 'candidate')).toBe(true)
    expect(rides.some(leg => leg.lineRecordId === from.line.id && leg.directionMethod === directionMethod)).toBe(true)
    expect(rides.some(leg => leg.lineRecordId === to.line.id && leg.directionMethod === directionMethod)).toBe(true)
    const transfer = journey!.legs.find(leg => leg.kind === 'transfer')
    expect(transfer).toMatchObject({
      kind: 'transfer',
      transferKind: 'same-stop-identity',
      status: 'candidate',
      walkingMeters: null,
      walkingSeconds: null,
    })
    expect(groupCandidateBusLegs(journey!.legs).filter(leg => leg.kind === 'ride')).toHaveLength(2)
  })

  it('keeps AFTU and TATA variants of line 55 separate when their ordered sequences differ', () => {
    const sourceDirection = (networkCode: string) => graph.directions.find(direction => {
      const line = lineById.get(direction.line_id)
      return line?.code === '55'
        && networkById.get(line.network_id) === networkCode
        && direction.direction_method === 'source_documented'
    })
    const aftu = sourceDirection('aftu')
    const tata = sourceDirection('tata')
    expect(aftu).toBeDefined()
    expect(tata).toBeDefined()
    const aftuSequence = (callsByDirection.get(aftu!.id) ?? []).map(call => call.stop_id)
    const tataSequence = (callsByDirection.get(tata!.id) ?? []).map(call => call.stop_id)
    expect(aftuSequence.length).toBeGreaterThan(0)
    expect(tataSequence.length).toBeGreaterThan(0)
    expect(aftuSequence).not.toEqual(tataSequence)
  })
})

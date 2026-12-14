import { documentaryDirections } from '../domain/documentaryGraph'
import type { RemoteMobilityGraph } from '../domain/mobilityKnowledge'

export interface CandidateJourneyLeg {
  network: string
  lineCode: string
  directionCode: string
  directionStatus: string
  directionMethod: string | null
  stopIds: string[]
  stopNames: string[]
  sourceUrl: string | null
  gapsAfterSegment: number[]
}
export interface CandidateJourneyTransfer {
  stopId: string
  stopName: string
  physicalInterchangeVerified: boolean
  status: 'candidate_unverified' | 'verified'
}
export interface CandidateJourney {
  legs: CandidateJourneyLeg[]
  transfers: CandidateJourneyTransfer[]
  status: 'candidate'
  timing: null
  walking: null
}
export interface CandidateJourneySearch {
  journeys: CandidateJourney[]
  reason?: 'UNKNOWN_ENDPOINT' | 'NO_DOCUMENTED_PATH' | 'INVALID_LIMIT'
}

interface SegmentRef {
  network: string
  lineCode: string
  directionCode: string
  directionStatus: string
  directionMethod: string | null
  segmentIndex: number
  stopIds: string[]
  stopNames: string[]
  sourceUrl: string | null
  gaps: number[]
}

/**
 * Searches only within source-documented contiguous fragments. A transfer is
 * possible in this topology view only when the exact canonical stop ID is
 * shared; a shared name, coordinate, or fuzzy match never creates an edge.
 *
 * This deliberately returns no duration, departure, wait, walking path, or
 * passenger-service guarantee. It is not the dated/verified route engine.
 */
export function findCandidateJourneys(
  graph: RemoteMobilityGraph,
  fromStopId: string,
  toStopId: string,
  maxTransfers = 3,
  maxJourneys = 8,
): CandidateJourneySearch {
  if (!Number.isInteger(maxTransfers) || maxTransfers < 0 || maxTransfers > 5
    || !Number.isInteger(maxJourneys) || maxJourneys < 1 || maxJourneys > 20) {
    return { journeys: [], reason: 'INVALID_LIMIT' }
  }
  if (!graph.reference_stops.some(stop => stop.id === fromStopId)
    || !graph.reference_stops.some(stop => stop.id === toStopId)) {
    return { journeys: [], reason: 'UNKNOWN_ENDPOINT' }
  }
  if (fromStopId === toStopId) return { journeys: [], reason: 'NO_DOCUMENTED_PATH' }

  const sources = new Map(graph.mobility_sources.map(source => [source.id, source.url ?? null]))
  const lines = new Map(graph.lines.map(line => [line.id, line]))
  const networks = new Map(graph.networks.map(network => [network.id, network.code]))
  const refs = new Map(graph.reference_stops.map(stop => [stop.id, stop.canonical_name]))
  const segments: SegmentRef[] = []

  for (const direction of graph.directions) {
    if (!['candidate', 'verified'].includes(direction.status)) continue
    const line = lines.get(direction.line_id)
    if (!line || line.status !== 'candidate') continue
    const network = networks.get(line.network_id)
    if (!network || !['ddd', 'aftu', 'tata'].includes(network)) continue
    const sourceUrl = line.source_id ? sources.get(line.source_id) ?? null : null
    if (!sourceUrl) continue
    const entries = documentaryDirections(graph, line.id).filter(item => item.direction.id === direction.id)
    for (const entry of entries) {
      entry.segments.forEach((segment, segmentIndex) => {
        if (segment.stopIds.length < 2) return
        segments.push({
          network,
          lineCode: line.code,
          directionCode: direction.direction_code,
          directionStatus: direction.status,
          directionMethod: direction.direction_method ?? null,
          segmentIndex,
          stopIds: [...segment.stopIds],
          stopNames: [...segment.stops],
          sourceUrl,
          gaps: [...entry.missingSequences],
        })
      })
    }
  }

  const byStop = new Map<string, number[]>()
  segments.forEach((segment, index) => {
    segment.stopIds.forEach(stopId => {
      const rows = byStop.get(stopId) ?? []
      rows.push(index)
      byStop.set(stopId, rows)
    })
  })

  const results: CandidateJourney[] = []
  const visit = (
    stopId: string,
    usedSegments: Set<number>,
    legs: CandidateJourneyLeg[],
    transfers: CandidateJourneyTransfer[],
  ) => {
    if (results.length >= maxJourneys) return
    for (const segmentIndex of byStop.get(stopId) ?? []) {
      if (usedSegments.has(segmentIndex)) continue
      const segment = segments[segmentIndex]
      const start = segment.stopIds.indexOf(stopId)
      for (let end = start + 1; end < segment.stopIds.length; end += 1) {
        const nextStopId = segment.stopIds[end]
        const leg: CandidateJourneyLeg = {
          network: segment.network,
          lineCode: segment.lineCode,
          directionCode: segment.directionCode,
          directionStatus: segment.directionStatus,
          directionMethod: segment.directionMethod,
          stopIds: segment.stopIds.slice(start, end + 1),
          stopNames: segment.stopNames.slice(start, end + 1),
          sourceUrl: segment.sourceUrl,
          gapsAfterSegment: segment.gaps,
        }
        const nextLegs = [...legs, leg]
        if (nextStopId === toStopId) {
          results.push({ legs: nextLegs, transfers: [...transfers], status: 'candidate', timing: null, walking: null })
          if (results.length >= maxJourneys) return
          continue
        }
        if (transfers.length >= maxTransfers) continue
        const nextUsed = new Set(usedSegments)
        nextUsed.add(segmentIndex)
        const alternatives = (byStop.get(nextStopId) ?? []).filter(index => index !== segmentIndex && !nextUsed.has(index))
        for (const nextIndex of alternatives) {
          const nextSegment = segments[nextIndex]
          if (nextSegment.network === segment.network && nextSegment.lineCode === segment.lineCode
            && nextSegment.directionCode === segment.directionCode) continue
          const membership = graph.stop_network_memberships.find(item => item.stop_id === nextStopId)
          const verified = membership?.physical_interchange_verified === true
            && membership.interchange_status === 'verified'
          const transfer: CandidateJourneyTransfer = {
            stopId: nextStopId,
            stopName: refs.get(nextStopId) ?? segment.stopNames[end],
            physicalInterchangeVerified: verified,
            status: verified ? 'verified' : 'candidate_unverified',
          }
          visit(nextStopId, nextUsed, nextLegs, [...transfers, transfer])
        }
      }
    }
  }

  visit(fromStopId, new Set(), [], [])
  const unique = new Map<string, CandidateJourney>()
  for (const journey of results) {
    const key = journey.legs.map(leg => `${leg.network}:${leg.lineCode}:${leg.directionCode}:${leg.stopIds.join(',')}`).join('|')
    if (!unique.has(key)) unique.set(key, journey)
  }
  const journeys = [...unique.values()].slice(0, maxJourneys)
  return journeys.length ? { journeys } : { journeys: [], reason: 'NO_DOCUMENTED_PATH' }
}

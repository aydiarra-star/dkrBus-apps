import type { CandidateBusJourney, CandidateBusLeg, CandidateBusPlan, CandidateBusRide, CandidateBusTransfer } from './candidateBusTopology'

export type CandidateBusDisplayLeg =
  | { kind: 'ride'; rides: CandidateBusRide[] }
  | { kind: 'transfer'; transfer: CandidateBusTransfer }

/** Regroupe les tronçons contigus d'un même sens sans traverser une correspondance. */
export function groupCandidateBusLegs(legs: CandidateBusLeg[]): CandidateBusDisplayLeg[] {
  const displayed: CandidateBusDisplayLeg[] = []
  for (const leg of legs) {
    const previous = displayed.at(-1)
    if (leg.kind === 'ride') {
      if (previous?.kind === 'ride') {
        const lastRide = previous.rides.at(-1)
        if (lastRide && lastRide.directionRecordId === leg.directionRecordId &&
          lastRide.lineRecordId === leg.lineRecordId && lastRide.toStopId === leg.fromStopId) {
          previous.rides.push(leg)
          continue
        }
      }
      displayed.push({ kind: 'ride', rides: [leg] })
    } else {
      displayed.push({ kind: 'transfer', transfer: leg })
    }
  }
  return displayed
}


/** Stable key for a documentary candidate, independent of its ranking position. */
export function candidateBusJourneyIdentity(journey: import('./candidateBusTopology').CandidateBusJourney): string {
  const legs = journey.legs.map(leg => leg.kind === 'ride'
    ? ['ride', leg.networkCode, leg.lineRecordId, leg.directionRecordId, leg.fromStopId, leg.toStopId]
    : ['transfer', leg.transferKind, leg.fromStopId, leg.toStopId, leg.status])
  return `bus-candidate:${encodeURIComponent(JSON.stringify(legs))}`
}


/** Candidate result contract shared by the routing adapter and its lazy UI panel. */
export type CandidateBusResult =
  | { kind: 'candidate'; id: string; journey: CandidateBusJourney }
  | { kind: 'unavailable'; id: string; message: string }
  | { kind: 'ambiguous'; id: string; message: string; endpointIds: string[] }

/** Normalize documentary results once so IDs and evidence labels cannot drift between consumers. */
export function candidateBusRouteResults(plan: CandidateBusPlan): CandidateBusResult[] {
  if (plan.status === 'ambiguous') {
    return [{
      kind: 'ambiguous',
      id: 'bus-candidate-ambiguous',
      message: plan.message,
      endpointIds: plan.unresolvedEndpointIds ?? [],
    }]
  }
  if (plan.status === 'unavailable') {
    return [{ kind: 'unavailable', id: 'bus-candidate-unavailable', message: plan.message }]
  }
  const occurrences = new Map<string, number>()
  return plan.journeys.map(journey => {
    const identity = candidateBusJourneyIdentity(journey)
    const occurrence = (occurrences.get(identity) ?? 0) + 1
    occurrences.set(identity, occurrence)
    return { kind: 'candidate' as const, id: `${identity}:${occurrence}`, journey }
  })
}


export interface CandidateBusRequestEndpoint {
  kind?: string
  stopId?: string
  snapshotId?: string
  lat?: number
  lng?: number
  label?: string
}

/** Stable request identity prevents a late documentary result from leaking into a newer search. */
export function candidateBusRequestIdentity(input: {
  origin?: CandidateBusRequestEndpoint | null
  destination?: CandidateBusRequestEndpoint | null
  maxChanges: number
  networkCodes: string[]
}): string {
  const endpointIdentity = (endpoint?: CandidateBusRequestEndpoint | null) => endpoint ? [
    endpoint.kind ?? null,
    endpoint.stopId ?? null,
    endpoint.snapshotId ?? null,
    Number.isFinite(endpoint.lat) ? endpoint.lat : null,
    Number.isFinite(endpoint.lng) ? endpoint.lng : null,
    endpoint.label?.trim() || null,
  ] : null
  const request = {
    origin: endpointIdentity(input.origin),
    destination: endpointIdentity(input.destination),
    maxChanges: input.maxChanges,
    networkCodes: [...input.networkCodes].sort(),
  }
  return `bus-request:${encodeURIComponent(JSON.stringify(request))}`
}

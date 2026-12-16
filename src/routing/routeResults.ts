import type { Journey, JourneySearch } from '../domain/journeys'
import type { DakarOutcome } from './dakar'
import type { CandidateBusJourney, CandidateBusPlan } from './candidateBusTopology'

type VerifiedJourney = Extract<DakarOutcome, { ok: true }>['options'][number]

/**
 * Normalized result records. Their discriminants preserve the source contract:
 * a published direct course is not a verified street-to-street itinerary, and
 * a documentary candidate is never coerced into a timed journey.
 */
export type RouteResult =
  | { kind: 'verified'; id: string; journey: VerifiedJourney }
  | { kind: 'published-direct'; id: string; journey: Journey }
  | { kind: 'candidate'; id: string; journey: CandidateBusJourney }
  | { kind: 'unavailable'; id: string; message: string }
  | { kind: 'ambiguous'; id: string; message: string; endpointIds: string[] }

type VerifiedRouteResult = Extract<RouteResult, { kind: 'verified' | 'unavailable' }>
type PublishedDirectRouteResult = Extract<RouteResult, { kind: 'published-direct' }>
type CandidateRouteResult = Extract<RouteResult, { kind: 'candidate' | 'ambiguous' | 'unavailable' }>

export interface RouteResultGroups {
  /** Passenger graph with admitted geometry, access and service evidence. */
  verified: VerifiedRouteResult[]
  /** Published timetable snapshot: direct rides only, with no transfer claim. */
  publishedDirect: PublishedDirectRouteResult[]
  /** Documentary topology; timings remain unknown unless explicitly supplied. */
  candidates: CandidateRouteResult[]
}

export function verifiedRouteResults(outcome: DakarOutcome): VerifiedRouteResult[] {
  if (!outcome.ok) {
    return [{ kind: 'unavailable', id: 'verified-unavailable', message: outcome.message }]
  }
  return outcome.options.map(journey => ({ kind: 'verified' as const, id: journey.id, journey }))
}

export function verifiedRouteResultKind(outcome: DakarOutcome): RouteResult['kind'] {
  return verifiedRouteResults(outcome)[0]?.kind ?? 'unavailable'
}

export function publishedDirectRouteResults(search: JourneySearch | null): PublishedDirectRouteResult[] {
  if (!search) return []
  return search.results.map((journey, index) => {
    // trip_id is preferred; the declared endpoint/time tuple is a fallback.
    // The result ordinal guarantees unique render keys even for duplicate or
    // incomplete feed identities, without pretending those records differ.
    const identity = journey.tripId ?? [
      journey.serviceId ?? 'no-service',
      journey.routeId,
      journey.departure.stopId,
      journey.arrival.stopId,
      journey.arrival.declaredTime,
    ].join(':')
    return {
      kind: 'published-direct' as const,
      id: `published-direct:${search.snapshotId ?? 'snapshot'}:${identity}:${journey.date}:${journey.departure.declaredTime}:${index}`,
      journey,
    }
  })
}

function candidateJourneyIdentity(journey: CandidateBusJourney): string {
  const legs = journey.legs.map(leg => leg.kind === 'ride'
    ? ['ride', leg.networkCode, leg.lineRecordId, leg.directionRecordId, leg.fromStopId, leg.toStopId]
    : ['transfer', leg.transferKind, leg.fromStopId, leg.toStopId, leg.status])
  // A candidate's identity is its ordered documentary topology, not its
  // current position in a ranked list. Metrics remain excluded because they
  // are intentionally unknown for this result class.
  return `bus-candidate:${encodeURIComponent(JSON.stringify(legs))}`
}

export function candidateRouteResults(plan: CandidateBusPlan): CandidateRouteResult[] {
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
    const identity = candidateJourneyIdentity(journey)
    const occurrence = (occurrences.get(identity) ?? 0) + 1
    occurrences.set(identity, occurrence)
    return {
      kind: 'candidate' as const,
      id: `${identity}:${occurrence}`,
      journey,
    }
  })
}

/**
 * Collects independent engines without globally sorting unlike evidence.
 * Callers render the three groups separately and may rank only within a group
 * whose metrics and semantics are comparable.
 */
export function collectRouteResultGroups(input: {
  verified: DakarOutcome | null
  published: JourneySearch | null
  candidates: CandidateBusPlan | null
}): RouteResultGroups {
  return {
    verified: input.verified ? verifiedRouteResults(input.verified) : [],
    publishedDirect: publishedDirectRouteResults(input.published),
    candidates: input.candidates ? candidateRouteResults(input.candidates) : [],
  }
}

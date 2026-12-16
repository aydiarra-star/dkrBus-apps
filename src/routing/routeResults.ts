import type { Journey, JourneySearch } from '../domain/journeys'
import type { DakarOutcome } from './dakar'
import type { CandidateBusJourney, CandidateBusPlan } from './candidateBusTopology'
import { candidateBusRouteResults } from './candidateBusPresentation'
import { publishedDirectRouteResults, type PublishedDirectRouteResult } from './publishedDirectResults'
export { publishedDirectRouteResults } from './publishedDirectResults'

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


export function candidateRouteResults(plan: CandidateBusPlan): CandidateRouteResult[] {
  return candidateBusRouteResults(plan)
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

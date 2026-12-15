import type { DakarOutcome } from './dakar'
import type { CandidateBusJourney, CandidateBusPlan } from './candidateBusTopology'

type VerifiedJourney = Extract<DakarOutcome, { ok: true }>['options'][number]

/**
 * Common presentation contract for the main journey calculator and documentary
 * bus topology. Candidate journeys deliberately remain a separate payload:
 * they are never coerced into the timed/verified Itinerary model.
 */
export type RouteResult =
  | { kind: 'verified'; id: string; journey: VerifiedJourney }
  | { kind: 'candidate'; id: string; journey: CandidateBusJourney }
  | { kind: 'unavailable'; id: string; message: string }
  | { kind: 'ambiguous'; id: string; message: string; endpointIds: string[] }

export function verifiedRouteResults(outcome: DakarOutcome): RouteResult[] {
  if (!outcome.ok) {
    return [{ kind: 'unavailable', id: 'verified-unavailable', message: outcome.message }]
  }
  return outcome.options.map(journey => ({ kind: 'verified' as const, id: journey.id, journey }))
}

export function verifiedRouteResultKind(outcome: DakarOutcome): RouteResult['kind'] {
  return verifiedRouteResults(outcome)[0]?.kind ?? 'unavailable'
}

export function candidateRouteResults(plan: CandidateBusPlan): RouteResult[] {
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
  return plan.journeys.map((journey, index) => ({
    kind: 'candidate' as const,
    id: `bus-candidate-${index + 1}`,
    journey,
  }))
}

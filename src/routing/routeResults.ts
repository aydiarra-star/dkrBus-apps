import type { DakarOutcome } from './dakar'
import type { CandidateBusJourney, CandidateBusPlan } from './candidateBusTopology'

type VerifiedJourneyResult = Extract<DakarOutcome, { ok: true }>

export type RouteResult =
  | { kind: 'verified'; id: string; outcome: VerifiedJourneyResult }
  | { kind: 'candidate'; id: string; journey: CandidateBusJourney }
  | { kind: 'unavailable'; id: string; message: string }
  | { kind: 'ambiguous'; id: string; message: string; endpointIds: string[] }

/** Shared presentation contract; it preserves the evidence class of each path. */
export function verifiedRouteResults(outcome: DakarOutcome): RouteResult[] {
  return outcome.ok
    ? [{ kind: 'verified', id: 'verified-network-journeys', outcome }]
    : [{ kind: 'unavailable', id: 'verified-network-unavailable', message: outcome.message }]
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

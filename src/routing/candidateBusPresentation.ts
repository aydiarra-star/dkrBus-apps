import type { CandidateBusLeg, CandidateBusRide, CandidateBusTransfer } from './candidateBusTopology'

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

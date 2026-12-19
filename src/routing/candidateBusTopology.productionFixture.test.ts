import { describe, expect, it } from 'vitest'
import productionCandidateGraph from './fixtures/production-ter-brt-candidate-graph.json'
import type { RemoteMobilityGraph } from '../domain/mobilityKnowledge'
import { groupCandidateBusLegs, planCandidateBusJourneys, type CandidateBusRide, type CandidateBusTransfer } from './candidateBusTopology'

const graph = productionCandidateGraph as unknown as RemoteMobilityGraph

function stopId(name: string): string {
  const stop = graph.reference_stops.find(item => item.canonical_name === name)
  if (!stop) throw new Error(`Fixture stop not found: ${name}`)
  return stop.id
}

describe('candidate routing against a read-only production-shaped snapshot', () => {
  it('keeps TER → BRT transfers candidate-only and never invents walking or journey times', () => {
    const plan = planCandidateBusJourneys(
      graph,
      { stopId: stopId('Diamniadio') },
      { stopId: stopId('Préfecture de Guédiawaye') },
      { maxChanges: 1, maxJourneys: 10, networkCodes: ['ter', 'brt'] },
    )

    expect(plan.status).toBe('candidate')
    expect(plan.journeys.length).toBeGreaterThan(0)

    const journeysWithTransfer = plan.journeys.filter(journey =>
      journey.legs.some(leg => leg.kind === 'transfer'),
    )
    expect(journeysWithTransfer.length).toBeGreaterThan(0)

    for (const journey of journeysWithTransfer) {
      expect(journey.status).toBe('candidate')
      expect(journey.lineChanges).toBe(1)
      expect(journey.departureAt).toBeNull()
      expect(journey.waitingSeconds).toBeNull()
      expect(journey.rideSeconds).toBeNull()
      expect(journey.walkingSeconds).toBeNull()
      expect(journey.totalSeconds).toBeNull()

      // The planner stores one ride edge per adjacent stop pair. The UI
      // groups consecutive edges into one leg per line/direction.
      const rideSegments = groupCandidateBusLegs(journey.legs).filter((leg): leg is Extract<ReturnType<typeof groupCandidateBusLegs>[number], { kind: 'ride' }> => leg.kind === 'ride')
      expect(rideSegments).toHaveLength(2)
      const rides = rideSegments.map(segment => segment.rides[0])
      expect(rides.every((ride: CandidateBusRide) => ride.sourceStatus === 'candidate')).toBe(true)
      expect(rides.map((ride: CandidateBusRide) => ride.directionMethod).sort()).toEqual(['reverse_derived', 'source_documented'])
      expect(rides.every(ride => ride.servicePatterns.length === 0)).toBe(true)

      const transfers = journey.legs.filter((leg): leg is CandidateBusTransfer => leg.kind === 'transfer')
      expect(transfers).toHaveLength(1)
      for (const transfer of transfers) {
        expect(transfer.kind).toBe('transfer')
        expect(transfer.status).toBe('candidate')
        // The source snapshot has 1,000 m / 1,400 m candidate values, but
        // the planner must not expose them as a verified walking route.
        expect(transfer.walkingMeters).toBeNull()
        expect(transfer.walkingSeconds).toBeNull()
      }
    }

    expect(journeysWithTransfer.some(journey => journey.legs.some(leg =>
      leg.kind === 'transfer'
      && leg.fromStopName === 'Dakar'
      && leg.toStopName === 'Petersen – Papa Gueye Fall',
    ))).toBe(true)
  })

  it('does not reverse a one-way candidate transfer to invent BRT → TER travel', () => {
    const plan = planCandidateBusJourneys(
      graph,
      { stopId: stopId('Préfecture de Guédiawaye') },
      { stopId: stopId('Diamniadio') },
      { maxChanges: 1, maxJourneys: 10, networkCodes: ['ter', 'brt'] },
    )

    expect(plan.status).toBe('unavailable')
    expect(plan.journeys).toHaveLength(0)
  })
  it('finds the live TER Dakar → AFTU 55 corridor through the shared Keur Mbaye Fall stop identity', () => {
    const plan = planCandidateBusJourneys(
      graph,
      { stopId: stopId('Dakar') },
      { stopId: '997b1c67-a5ec-4944-8fec-9b1c11d7b115' },
      { maxChanges: 1, maxJourneys: 10, networkCodes: ['ter', 'aftu'] },
    )

    expect(plan.status).toBe('candidate')
    const journey = plan.journeys.find(item => item.legs.some(leg =>
      leg.kind === 'transfer' && leg.transferKind === 'same-stop-identity',
    ))
    expect(journey).toBeDefined()
    expect(journey!.lineChanges).toBe(1)
    expect(journey!.departureAt).toBeNull()
    expect(journey!.waitingSeconds).toBeNull()
    expect(journey!.rideSeconds).toBeNull()
    expect(journey!.walkingSeconds).toBeNull()
    expect(journey!.totalSeconds).toBeNull()

    const displayLegs = groupCandidateBusLegs(journey!.legs)
    const rides = displayLegs.filter((leg): leg is Extract<ReturnType<typeof groupCandidateBusLegs>[number], { kind: 'ride' }> => leg.kind === 'ride')
    expect(rides.map(leg => [leg.rides[0].networkCode, leg.rides[0].lineCode])).toEqual([['ter', 'TER'], ['aftu', '55']])
    expect(rides[1].rides[0].directionMethod).toBe('source_documented')
    expect(rides[1].rides[0].sourceStatus).toBe('candidate')
    expect(rides[1].rides[0].servicePatterns).toHaveLength(1)
    expect(rides[1].rides[0].servicePatterns[0]).toMatchObject({
      status: 'candidate', headwayMinMinutes: 11.6, headwayMaxMinutes: 11.6, expectedWaitMinutes: 8,
    })

    const transfer = journey!.legs.find((leg): leg is CandidateBusTransfer => leg.kind === 'transfer')
    expect(transfer).toMatchObject({
      transferKind: 'same-stop-identity',
      fromStopId: 'c88169fa-994b-41fa-8a38-3094fdc7ad94',
      toStopId: 'c88169fa-994b-41fa-8a38-3094fdc7ad94',
      fromStopName: 'Keur Mbaye Fall',
      toStopName: 'Keur Mbaye Fall',
      status: 'candidate',
      walkingMeters: null,
      walkingSeconds: null,
    })
  })

})

import { describe, expect, it } from 'vitest'
import type { DakarOutcome } from './dakar'
import type { CandidateBusJourney, CandidateBusPlan } from './candidateBusTopology'
import { candidateRouteResults, verifiedRouteResultKind } from './routeResults'

const journey: CandidateBusJourney = {
  status: 'candidate',
  legs: [],
  lineChanges: 0,
  departureAt: null,
  waitingSeconds: null,
  rideSeconds: null,
  walkingSeconds: null,
  totalSeconds: null,
  warnings: ['Durées inconnues.'],
}

describe('contrat commun des résultats de trajet', () => {
  it('conserve un parcours documentaire dans la branche candidate sans lui attribuer de durée', () => {
    const plan: CandidateBusPlan = {
      status: 'candidate',
      journeys: [journey],
      message: 'Séquence documentaire.',
    }

    expect(candidateRouteResults(plan)).toEqual([{
      kind: 'candidate',
      id: 'bus-candidate-1',
      journey,
    }])
    expect(candidateRouteResults(plan)[0]).toMatchObject({
      kind: 'candidate',
      journey: { departureAt: null, waitingSeconds: null, rideSeconds: null, walkingSeconds: null, totalSeconds: null },
    })
  })

  it('distingue un arrêt ambigu et conserve ses identifiants non résolus', () => {
    const plan: CandidateBusPlan = {
      status: 'ambiguous',
      journeys: [],
      message: 'Plusieurs arrêts portent ce nom.',
      unresolvedEndpointIds: ['stop-a', 'stop-b'],
    }

    expect(candidateRouteResults(plan)).toEqual([{
      kind: 'ambiguous',
      id: 'bus-candidate-ambiguous',
      message: plan.message,
      endpointIds: ['stop-a', 'stop-b'],
    }])
  })

  it('représente une absence de chemin sans la confondre avec une ambiguïté', () => {
    const plan: CandidateBusPlan = {
      status: 'unavailable',
      journeys: [],
      message: 'Aucun chemin documentaire.',
    }

    expect(candidateRouteResults(plan)).toEqual([{
      kind: 'unavailable',
      id: 'bus-candidate-unavailable',
      message: plan.message,
    }])
  })

  it('garde les parcours validés distincts des résultats indisponibles', () => {
    expect(verifiedRouteResultKind({ ok: true } as DakarOutcome)).toBe('verified')
    expect(verifiedRouteResultKind({ ok: false } as DakarOutcome)).toBe('unavailable')
  })
})

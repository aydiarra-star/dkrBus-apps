import { describe, expect, it } from 'vitest'
import type { DakarOutcome } from './dakar'
import type { CandidateBusJourney, CandidateBusPlan } from './candidateBusTopology'
import { candidateRouteResults, verifiedRouteResultKind, verifiedRouteResults } from './routeResults'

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

  it('normalise les parcours vérifiés sans les confondre avec les candidats', () => {
    const journey = { id: 'verified-trip-1' } as Extract<DakarOutcome, { ok: true }>['options'][number]
    expect(verifiedRouteResults({ ok: true, options: [journey] })).toEqual([{
      kind: 'verified',
      id: 'verified-trip-1',
      journey,
    }])
    expect(verifiedRouteResultKind({ ok: true, options: [journey] })).toBe('verified')
  })

  it('représente un refus du calculateur principal comme indisponible', () => {
    const outcome = { ok: false, code: 'NO_PATH', message: 'Aucun trajet vérifié.' } as DakarOutcome
    expect(verifiedRouteResults(outcome)).toEqual([{
      kind: 'unavailable',
      id: 'verified-unavailable',
      message: 'Aucun trajet vérifié.',
    }])
    expect(verifiedRouteResultKind(outcome)).toBe('unavailable')
  })
})

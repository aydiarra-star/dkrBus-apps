import { describe, expect, it } from 'vitest'
import type { DakarOutcome } from './dakar'
import type { CandidateBusJourney, CandidateBusPlan } from './candidateBusTopology'
import { candidateRouteResults, verifiedRouteResults } from './routeResults'

const candidateJourney: CandidateBusJourney = {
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
  it('conserve les parcours documentaires comme candidats sans leur attribuer de durée', () => {
    const plan: CandidateBusPlan = {
      status: 'candidate',
      journeys: [candidateJourney],
      message: 'Séquence documentaire.',
    }
    const results = candidateRouteResults(plan)
    expect(results).toHaveLength(1)
    expect(results[0]).toMatchObject({
      kind: 'candidate',
      journey: {
        departureAt: null,
        waitingSeconds: null,
        rideSeconds: null,
        walkingSeconds: null,
        totalSeconds: null,
      },
    })
  })

  it('distingue les arrêts ambigus et conserve les identifiants non résolus', () => {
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

  it('maintient la séparation entre parcours vérifiés et refus de calcul', () => {
    expect(verifiedRouteResults({ ok: true, options: [] } as DakarOutcome)[0].kind).toBe('verified')
    expect(verifiedRouteResults({ ok: false, code: 'NO_PATH', message: 'Aucun chemin.' } as DakarOutcome)[0].kind).toBe('unavailable')
  })
})

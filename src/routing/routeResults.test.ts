import { describe, expect, it } from 'vitest'
import type { DakarOutcome } from './dakar'
import type { CandidateBusJourney, CandidateBusPlan } from './candidateBusTopology'
import type { JourneySearch } from '../domain/journeys'
import { candidateBusRequestIdentity } from './candidateBusPresentation'
import {
  candidateRouteResults,
  collectRouteResultGroups,
  publishedDirectRouteResults,
  verifiedRouteResultKind,
  verifiedRouteResults,
} from './routeResults'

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

const directSearch = {
  results: [{
    tripId: 'trip-7',
    routeId: 'route-2',
    date: '2026-12-16',
    departure: { declaredTime: '08:15' },
  }],
} as JourneySearch

describe('contrat commun des résultats de trajet', () => {
  it('conserve un parcours documentaire dans la branche candidate sans lui attribuer de durée', () => {
    const plan: CandidateBusPlan = {
      status: 'candidate',
      journeys: [journey],
      message: 'Séquence documentaire.',
    }

    expect(candidateRouteResults(plan)).toEqual([{
      kind: 'candidate',
      id: 'bus-candidate:%5B%5D:1',
      journey,
    }])
    expect(candidateRouteResults(plan)[0]).toMatchObject({
      kind: 'candidate',
      journey: { departureAt: null, waitingSeconds: null, rideSeconds: null, walkingSeconds: null, totalSeconds: null },
    })
  })

  it('conserve les identifiants des candidats lorsque leur ordre change et distingue les doublons', () => {
    const ride = (lineRecordId: string, fromStopId: string, toStopId: string) => ({
      kind: 'ride' as const,
      networkCode: 'ddd',
      lineCode: lineRecordId,
      lineRecordId,
      directionCode: 'outbound',
      directionMethod: 'documented',
      directionRecordId: `direction-${lineRecordId}`,
      directionStatus: 'candidate' as const,
      fromStopId,
      fromStopName: fromStopId,
      toStopId,
      toStopName: toStopId,
      sequenceStatus: 'documented-contiguous' as const,
      sourceStatus: 'candidate' as const,
      servicePatterns: [],
    })
    const first = { ...journey, legs: [ride('line-a', 'stop-1', 'stop-2')] }
    const second = { ...journey, legs: [ride('line-b', 'stop-3', 'stop-4')] }
    const ids = (journeys: CandidateBusJourney[]) => candidateRouteResults({
      status: 'candidate', journeys, message: 'Candidats.',
    }).map(result => result.id)

    const original = ids([first, second])
    expect(ids([second, first])).toEqual([original[1], original[0]])
    const duplicates = ids([first, first])
    expect(new Set(duplicates).size).toBe(2)
    expect(duplicates[0]).not.toBe(duplicates[1])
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

  it('normalise les courses publiées comme courses directes, sans les qualifier de parcours vérifiés', () => {
    const results = publishedDirectRouteResults(directSearch)
    expect(results).toHaveLength(1)
    expect(results[0]).toMatchObject({
      kind: 'published-direct',
      id: 'published-direct:snapshot:trip-7:2026-12-16:08:15:0',
      journey: directSearch.results[0],
    })
    expect(results[0]).not.toHaveProperty('legs')
  })

  it('génère des identifiants distincts lorsque le snapshot ne fournit pas de trip_id', () => {
    const noTripIds = {
      ...directSearch,
      results: [
        {
          ...directSearch.results[0],
          tripId: null,
          serviceId: 'service-1',
          departure: { ...directSearch.results[0].departure, stopId: 'origin' },
          arrival: { stopId: 'destination-a', declaredTime: '09:00' },
        },
        {
          ...directSearch.results[0],
          tripId: null,
          serviceId: 'service-1',
          departure: { ...directSearch.results[0].departure, stopId: 'origin' },
          arrival: { stopId: 'destination-b', declaredTime: '09:05' },
        },
      ],
    } as JourneySearch

    const results = publishedDirectRouteResults(noTripIds)
    expect(results).toHaveLength(2)
    expect(new Set(results.map(result => result.id)).size).toBe(2)
  })

  it('garantit des clés uniques même pour deux enregistrements publiés identiques', () => {
    const duplicated = {
      ...directSearch,
      results: [directSearch.results[0], directSearch.results[0]],
    } as JourneySearch

    const results = publishedDirectRouteResults(duplicated)
    expect(results.map(result => result.id)).toEqual([
      'published-direct:snapshot:trip-7:2026-12-16:08:15:0',
      'published-direct:snapshot:trip-7:2026-12-16:08:15:1',
    ])
  })

  it('conserve les trois moteurs dans des groupes séparés et ne les trie pas ensemble', () => {
    const verifiedJourney = { id: 'verified-trip' } as Extract<DakarOutcome, { ok: true }>['options'][number]
    const candidatePlan: CandidateBusPlan = { status: 'candidate', journeys: [journey], message: 'Candidat.' }
    const groups = collectRouteResultGroups({
      verified: { ok: true, options: [verifiedJourney] },
      published: directSearch,
      candidates: candidatePlan,
    })

    expect(groups.verified.map(result => result.kind)).toEqual(['verified'])
    expect(groups.publishedDirect.map(result => result.kind)).toEqual(['published-direct'])
    expect(groups.candidates.map(result => result.kind)).toEqual(['candidate'])
    expect(groups.candidates[0]).toMatchObject({
      journey: { departureAt: null, waitingSeconds: null, rideSeconds: null, walkingSeconds: null, totalSeconds: null },
    })
  })


  it('isole les résultats candidats par identité de recherche et ignore l’ordre des réseaux', () => {
    const base = {
      origin: { kind: 'stop', stopId: 'origin-1', snapshotId: 'snapshot-a', lat: 14.7, lng: -17.4, label: 'Gare' },
      destination: { kind: 'map', lat: 14.72, lng: -17.43, label: 'Marché' },
      maxChanges: 3,
      networkCodes: ['ddd', 'aftu', 'tata'],
    }
    const key = candidateBusRequestIdentity(base)

    expect(candidateBusRequestIdentity({ ...base, networkCodes: ['tata', 'ddd', 'aftu'] })).toBe(key)
    expect(candidateBusRequestIdentity({ ...base, maxChanges: 2 })).not.toBe(key)
    expect(candidateBusRequestIdentity({ ...base, networkCodes: ['ddd', 'aftu'] })).not.toBe(key)
    expect(candidateBusRequestIdentity({
      ...base,
      destination: { ...base.destination, lat: 14.73 },
    })).not.toBe(key)
    expect(candidateBusRequestIdentity({
      ...base,
      origin: { ...base.origin, snapshotId: 'snapshot-b' },
    })).not.toBe(key)
  })

  it('retourne des groupes vides pour les sources non sollicitées, sans inventer une indisponibilité', () => {
    expect(collectRouteResultGroups({ verified: null, published: null, candidates: null })).toEqual({
      verified: [],
      publishedDirect: [],
      candidates: [],
    })
  })
})

import { describe, expect, it } from 'vitest'
import type { StopOption } from '../domain/stops'
import { resolveEndpointCandidates, toDakarEndpoint } from './endpointResolution'

function option(overrides: Partial<StopOption> = {}): StopOption {
  return {
    value: 'ref:ter-dakar',
    kind: 'reference',
    label: 'Dakar',
    group: 'TER',
    hint: 'Gare TER',
    selectable: true,
    networkId: 'ter',
    stopId: 'ter-dakar',
    lat: 14.6708,
    lon: -17.4367,
    keywords: [],
    ...overrides,
  }
}

describe('résolution explicite des extrémités multimodales', () => {
  it('résout une option unique en conservant son identité et ses coordonnées', () => {
    expect(resolveEndpointCandidates([option()])).toEqual({
      status: 'resolved',
      endpoint: {
        id: 'ref:ter-dakar',
        label: 'Dakar',
        kind: 'reference',
        networkId: 'ter',
        stopId: 'ter-dakar',
        lat: 14.6708,
        lon: -17.4367,
      },
    })
  })

  it('conserve deux arrêts de même nom comme ambigus s’ils ont des identités distinctes', () => {
    const result = resolveEndpointCandidates([
      option({ value: 'ref:keur-massar-a', stopId: 'keur-massar-a', label: 'Keur Massar' }),
      option({ value: 'ref:keur-massar-b', stopId: 'keur-massar-b', label: 'Keur Massar', networkId: 'ddd' }),
    ])
    expect(result.status).toBe('ambiguous')
    if (result.status === 'ambiguous') {
      expect(result.candidates.map(candidate => candidate.id)).toEqual([
        'ref:keur-massar-a',
        'ref:keur-massar-b',
      ])
    }
  })

  it('déduplique une même identité répétée dans les résultats de recherche', () => {
    const selected = option()
    expect(resolveEndpointCandidates([selected, selected])).toMatchObject({
      status: 'resolved',
      endpoint: { id: 'ref:ter-dakar' },
    })
  })

  it('ne transforme pas une entrée informative non sélectionnable en arrêt', () => {
    expect(resolveEndpointCandidates([
      option({ value: 'network:ter', kind: 'network', selectable: false, stopId: null, lat: null, lon: null }),
    ])).toEqual({ status: 'unresolved', reason: 'not-selectable' })
  })

  it('refuse les coordonnées invalides au lieu de créer un point de montée', () => {
    expect(resolveEndpointCandidates([option({ lat: 200 })])).toEqual({
      status: 'unresolved',
      reason: 'invalid-coordinates',
    })
  })

  it('retourne aucun résultat sans fabriquer de point à partir d’une liste vide', () => {
    expect(resolveEndpointCandidates([])).toEqual({ status: 'unresolved', reason: 'no-match' })
  })

  it('préserve le namespace et le snapshot GTFS dans l’adaptateur du routeur', () => {
    const result = resolveEndpointCandidates([option({
      value: 'published:stop-42', kind: 'published', networkId: null, stopId: 'stop-42',
      snapshotId: 'snapshot-2026-12-16',
    })])
    expect(result.status).toBe('resolved')
    if (result.status === 'resolved') expect(toDakarEndpoint(result.endpoint)).toEqual({
      label: 'Dakar', lat: 14.6708, lng: -17.4367, kind: 'stop',
      snapshotId: 'snapshot-2026-12-16', stopId: 'stop-42',
    })
  })

  it('n’injecte pas un arrêt publié sans snapshot dans le graphe local', () => {
    const result = resolveEndpointCandidates([option({
      value: 'published:stop-without-snapshot', kind: 'published', stopId: 'stop-without-snapshot', networkId: null,
    })])
    expect(result.status).toBe('resolved')
    if (result.status === 'resolved') {
      const endpoint = toDakarEndpoint(result.endpoint)
      expect(endpoint.kind).toBe('map')
      expect(endpoint).not.toHaveProperty('stopId')
      expect(endpoint).not.toHaveProperty('snapshotId')
    }
  })

  it('ne transforme pas un repère de carte en quai identifié', () => {
    const result = resolveEndpointCandidates([option({
      value: 'landmark:market', kind: 'landmark', stopId: null, networkId: null,
    })])
    expect(result.status).toBe('resolved')
    if (result.status === 'resolved') expect(toDakarEndpoint(result.endpoint)).toEqual({
      label: 'Dakar', lat: 14.6708, lng: -17.4367, kind: 'map', landmarkId: 'landmark:market',
    })
  })

  it('préserve les identifiants de repères cartographiques hors namespace landmark', () => {
    const result = resolveEndpointCandidates([option({
      value: 'bus-map:section-17', kind: 'landmark', stopId: null, networkId: null,
    })])
    expect(result.status).toBe('resolved')
    if (result.status === 'resolved') expect(toDakarEndpoint(result.endpoint)).toMatchObject({
      kind: 'map', landmarkId: 'bus-map:section-17',
    })
  })

  it('conserve le snapshot d’un arrêt publié pour éviter les identités GTFS périmées', () => {
    expect(resolveEndpointCandidates([
      option({
        value: 'published:stop-42',
        kind: 'published',
        networkId: null,
        stopId: 'stop-42',
        snapshotId: 'snapshot-2026-12-16',
      }),
    ])).toMatchObject({
      status: 'resolved',
      endpoint: { id: 'published:stop-42', stopId: 'stop-42', snapshotId: 'snapshot-2026-12-16' },
    })
  })
})

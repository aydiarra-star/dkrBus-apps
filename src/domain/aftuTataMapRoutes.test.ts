import { describe, expect, it } from 'vitest'
import { DAKAR_REGION_BOUNDS, CORRIDOR_LINES } from './corridors'
import { AFTU_TATA_MAP_ROUTES } from '../data/aftuTataMapRoutes'
import { TATA_PUBLISHED_ROUTE_CANDIDATES } from '../data/tataPublishedRouteCandidates'

describe('corridors cartographiques AFTU/TATA', () => {
  it('conserve des points ordonnés et géolocalisés dans l’agglomération élargie', () => {
    for (const route of AFTU_TATA_MAP_ROUTES) {
      expect(route.waypoints.length).toBeGreaterThanOrEqual(2)
      for (const point of route.waypoints) {
        expect(point.lat).toBeGreaterThanOrEqual(DAKAR_REGION_BOUNDS.minLat)
        expect(point.lat).toBeLessThanOrEqual(DAKAR_REGION_BOUNDS.maxLat)
        expect(point.lon).toBeGreaterThanOrEqual(DAKAR_REGION_BOUNDS.minLon)
        expect(point.lon).toBeLessThanOrEqual(DAKAR_REGION_BOUNDS.maxLon)
      }
    }
  })

  it('couvre les pôles et secteurs périphériques des lignes AFTU publiées', () => {
    const allNames = new Set(AFTU_TATA_MAP_ROUTES.flatMap((route) => route.waypoints.map((point) => point.name)))
    for (const name of ['Sangalkam', 'Bargny', 'Rufisque', 'Keur Massar', 'Malika', 'Tivaouane Peulh', 'Mermoz', 'Ngor', 'Ouakam', 'Cité Avion', 'Yoff', 'Bambilor', 'Boune', 'Marché de Niague']) {
      expect(allNames.has(name)).toBe(true)
    }
  })

  it('ne crée aucune ligne sans identifiant unique ni code de ligne', () => {
    expect(new Set(AFTU_TATA_MAP_ROUTES.map((route) => route.id)).size).toBe(AFTU_TATA_MAP_ROUTES.length)
    expect(AFTU_TATA_MAP_ROUTES.every((route) => route.id && route.line)).toBe(true)
  })

  it('garde les corridors AFTU/TATA de référence désactivés dans le calculateur', () => {
    const referenceLines = CORRIDOR_LINES.filter((line) => line.network === 'aftu_tata')
    expect(referenceLines.length).toBeGreaterThan(0)
    expect(referenceLines.every((line) => line.plannerEnabled === false)).toBe(true)
  })

  it('conserve les fiches TATA secondaires en revue et sans retour indépendant', () => {
    expect(TATA_PUBLISHED_ROUTE_CANDIDATES.length).toBeGreaterThan(0)
    for (const candidate of TATA_PUBLISHED_ROUTE_CANDIDATES) {
      expect(candidate.status).toBe('NEEDS_HUMAN_REVIEW')
      expect(candidate.directionCoverage).toBe('SINGLE_DESCRIPTION_WITH_RETURN_VARIANTS')
    }
  })
})

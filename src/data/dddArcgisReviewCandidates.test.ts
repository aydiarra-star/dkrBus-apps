import { describe, expect, it } from 'vitest'
import {
  DDD_ARCGIS_LINE_219_DUPLICATE_CANDIDATES,
  DDD_ARCGIS_LINE_228_STOP_CANDIDATES,
} from './dddArcgisReviewCandidates'

describe('DDD ArcGIS read-only review candidates', () => {
  it('keeps the 33 duplicated Daroukhane–Ouakam stop pairs as review-only line 219 candidates', () => {
    expect(DDD_ARCGIS_LINE_219_DUPLICATE_CANDIDATES).toHaveLength(33)
    const objectIds = new Set<number>()
    const globalIds = new Set<string>()
    for (const candidate of DDD_ARCGIS_LINE_219_DUPLICATE_CANDIDATES) {
      expect(candidate).toMatchObject({
        sourceLineValue: 'ligne_218',
        candidateLine: '219',
        status: 'REVIEW_ONLY',
      })
      expect(candidate.sourceObjectIds).toHaveLength(2)
      expect(candidate.sourceGlobalIds).toHaveLength(2)
      expect(candidate.sourceObjectIds[0]).not.toBe(candidate.sourceObjectIds[1])
      expect(candidate.sourceGlobalIds[0]).not.toBe(candidate.sourceGlobalIds[1])
      for (const id of candidate.sourceObjectIds) {
        expect(objectIds.has(id)).toBe(false)
        objectIds.add(id)
      }
      for (const id of candidate.sourceGlobalIds) {
        expect(globalIds.has(id)).toBe(false)
        globalIds.add(id)
      }
      expect(candidate.longitude).toBeLessThan(0)
      expect(candidate.latitude).toBeGreaterThan(0)
    }
    expect(objectIds.size).toBe(66)
    expect(globalIds.size).toBe(66)
  })

  it('preserves all four line 228 stop features without inventing a route geometry', () => {
    expect(DDD_ARCGIS_LINE_228_STOP_CANDIDATES).toHaveLength(4)
    expect(DDD_ARCGIS_LINE_228_STOP_CANDIDATES.map((item) => item.sourceObjectId)).toEqual([50, 51, 52, 53])
    for (const candidate of DDD_ARCGIS_LINE_228_STOP_CANDIDATES) {
      expect(candidate).toMatchObject({
        sourceLineValue: 'ligne_228',
        candidateLine: '228',
        status: 'REVIEW_ONLY',
        routeGeometryPresent: false,
      })
    }
    expect(DDD_ARCGIS_LINE_228_STOP_CANDIDATES.map((item) => item.stopName)).toContain('Arret Mairie de Yène')
  })
})

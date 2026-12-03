import { describe, expect, it } from 'vitest'
import {
  DDD_OFFICIAL_INDEX_ONLY_REFERENCES,
  getDddOfficialIndexOnlyReference,
} from './dddOfficialIndexOnlyReferences'

describe('DDD official index-only route references', () => {
  it('keeps 501 and the four 502/503 variants distinct without inventing stops', () => {
    expect(DDD_OFFICIAL_INDEX_ONLY_REFERENCES.map((item) => item.line)).toEqual([
      '501', '502A', '502B', '503A', '503B',
    ])
    for (const item of DDD_OFFICIAL_INDEX_ONLY_REFERENCES) {
      expect(item.stops).toEqual([])
      expect(item.routingEligible).toBe(false)
      expect(item.sourceUrl).toBe('https://demdikk.sn/info-voyageurs/')
      expect(item.retrievedOn).toBe('2026-12-03')
      expect(item.sourceConflict.length).toBeGreaterThan(20)
    }
  })

  it('preserves the 501 index endpoints separately from the detailed page endpoints', () => {
    expect(getDddOfficialIndexOnlyReference('501')).toMatchObject({
      origin: 'Gare de Dakar',
      destination: 'Palais 2',
      detailStatus: 'endpoint_conflict',
      detailedPageLine: '501',
      detailedPageOrigin: 'Palais 2',
      detailedPageDestination: 'Leclerc',
      routingEligible: false,
      stops: [],
    })
  })

  it('does not assign generic 502 and 503 loops to their A/B variants', () => {
    expect(getDddOfficialIndexOnlyReference('502A')).toMatchObject({
      origin: 'Colobane', destination: 'UCAD',
      detailStatus: 'variant_mapping_unresolved', detailedPageLine: '502',
      detailedPageOrigin: null, detailedPageDestination: null, stops: [],
    })
    expect(getDddOfficialIndexOnlyReference('502B')?.destination).toBe('Abass Ndao')
    expect(getDddOfficialIndexOnlyReference('503A')?.destination).toBe('Mole 8')
    expect(getDddOfficialIndexOnlyReference('503B')?.destination).toBe('Hydrocarbure')
    expect(getDddOfficialIndexOnlyReference('502')).toBeNull()
    expect(getDddOfficialIndexOnlyReference('503')).toBeNull()
  })
})

import { describe, expect, it } from 'vitest'
import { directionLabel, servicePatternLabel } from './CandidateBusPlannerPanel'

describe('directionLabel', () => {
  it('does not confuse a candidate outbound direction with a reverse direction', () => {
    expect(directionLabel('candidate_outbound', 'candidate')).toContain('sens aller')
    expect(directionLabel('candidate_outbound', 'candidate')).toContain('direction candidate à confirmer')
  })

  it('keeps candidate return and explicitly reverse-derived directions distinct', () => {
    expect(directionLabel('candidate_return', 'candidate')).toContain('sens retour')
    expect(directionLabel('reverse_derived', 'candidate')).toContain('sens inverse candidat')
  })
})

describe('servicePatternLabel', () => {
  it('states earliest published bounds precisely without calling them indicative', () => {
    const label = servicePatternLabel({
      periodLabel: null, serviceStart: null, serviceStartEarliest: '06:00', serviceStartLatest: null,
      serviceEnd: null, serviceEndEarliest: '21:00', serviceEndLatest: null,
      headwayMinMinutes: null, headwayMaxMinutes: null, expectedWaitMinutes: 5, status: 'candidate',
    })
    expect(label).toContain('début au plus tôt 06:00')
    expect(label).toContain('fin au plus tôt 21:00')
    expect(label).toContain('attente moyenne théorique 5 min')
    expect(label).not.toContain('indicatif')
    expect(label).not.toContain('estimation')
  })
})

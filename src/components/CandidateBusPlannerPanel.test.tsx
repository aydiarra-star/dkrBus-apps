import { describe, expect, it } from 'vitest'
import { directionLabel } from './CandidateBusPlannerPanel'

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

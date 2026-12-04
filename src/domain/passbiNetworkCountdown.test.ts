import { describe, expect, it } from 'vitest'
import { nextPassBiSummaryDeparture, type PassBiNetworkSummary } from './passbiNetworkSummary'

const fixture: PassBiNetworkSummary = {
  network: 'DDD', calendar_mode: 'ROLLING', time_semantics: 'SCHEDULED_ONLY',
  weekdays: Array.from({ length: 7 }, (_, index) => index === 4 ? [[12 * 3600 + 25 * 60, '16B', 'Gare Palais', 'route-16b']] : []) as PassBiNetworkSummary['weekdays'],
}

describe('compact network countdown', () => {
  it('selects the first valid departure after now', () => {
    expect(nextPassBiSummaryDeparture(fixture, Date.parse('2026-12-04T12:00:00Z'))?.at)
      .toBe(Date.parse('2026-12-04T12:25:00Z'))
  })
})

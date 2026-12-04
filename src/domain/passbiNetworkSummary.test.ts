import { describe, expect, it } from 'vitest'
import { nextPassBiSummaryDeparture, type PassBiNetworkSummary } from './passbiNetworkSummary'

const summary: PassBiNetworkSummary = {
  network: 'DDD',
  calendar_mode: 'ROLLING',
  time_semantics: 'SCHEDULED_ONLY',
  weekdays: Array.from({ length: 7 }, (_, weekday) => weekday === 4
    ? [[12 * 3600 + 25 * 60, '16B', 'Gare Palais', 'route-16b']]
    : weekday === 5
      ? [[6 * 3600, '218', 'Poste Thiaroye', 'route-218']]
      : []),
}

describe('nextPassBiSummaryDeparture', () => {
  it('returns the next scheduled departure for the current Dakar weekday', () => {
    const now = Date.parse('2026-12-04T12:00:00Z')
    expect(nextPassBiSummaryDeparture(summary, now)).toMatchObject({
      at: Date.parse('2026-12-04T12:25:00Z'),
      route: { id: 'route-16b', short: '16B' },
      stopName: 'Gare Palais',
    })
  })

  it('advances to the next service day after today’s departure has passed', () => {
    const now = Date.parse('2026-12-04T13:00:00Z')
    expect(nextPassBiSummaryDeparture(summary, now)?.at).toBe(Date.parse('2026-12-05T06:00:00Z'))
  })

  it('does not invent a departure when the rolling horizon has no service', () => {
    const empty = { ...summary, weekdays: Array.from({ length: 7 }, () => []) as PassBiNetworkSummary['weekdays'] }
    expect(nextPassBiSummaryDeparture(empty, Date.parse('2026-12-04T12:00:00Z'))).toBeNull()
  })
})

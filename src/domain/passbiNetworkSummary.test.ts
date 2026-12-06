import { describe, expect, it } from 'vitest'
import { nextPassBiSummaryDeparture, nextPassBiSummaryDepartures, type PassBiNetworkSummary } from './passbiNetworkSummary'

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

  it('shows the next countdown for each line in a stable route order, not a moving departure order', () => {
    const multi = {
      ...summary,
      weekdays: Array.from({ length: 7 }, (_, weekday) => weekday === 4
        ? [
            [12 * 3600 + 40 * 60, '16B', 'Gare Palais', 'route-16b'],
            [12 * 3600 + 20 * 60, '218', 'Poste Thiaroye', 'route-218'],
            [12 * 3600 + 30 * 60, '73', 'Station Ciel Oil', 'route-73'],
            [12 * 3600 + 50 * 60, '16B', 'Colobane', 'route-16b'],
          ]
        : []),
    } as PassBiNetworkSummary
    const result = nextPassBiSummaryDepartures(multi, Date.parse('2026-12-04T12:00:00Z'), 3)
    expect(result.map(item => [item.route.short, item.at, item.stopName])).toEqual([
      ['16B', Date.parse('2026-12-04T12:40:00Z'), 'Gare Palais'],
      ['73', Date.parse('2026-12-04T12:30:00Z'), 'Station Ciel Oil'],
      ['218', Date.parse('2026-12-04T12:20:00Z'), 'Poste Thiaroye'],
    ])
  })

  it('returns every line when the caller requests full network coverage', () => {
    const multi = {
      ...summary,
      weekdays: Array.from({ length: 7 }, (_, weekday) => weekday === 4
        ? [
            [12 * 3600 + 25 * 60, '16B', 'Gare Palais', 'route-16b'],
            [12 * 3600 + 40 * 60, '218', 'Poste Thiaroye', 'route-218'],
            [12 * 3600 + 35 * 60, '73', 'Station Ciel Oil', 'route-73'],
            [12 * 3600 + 50 * 60, '85', 'Liberté 5', 'route-85'],
          ]
        : []),
    } as PassBiNetworkSummary
    const result = nextPassBiSummaryDepartures(multi, Date.parse('2026-12-04T12:00:00Z'), Number.MAX_SAFE_INTEGER)
    expect(result.map(item => item.route.short)).toEqual(['16B', '73', '85', '218'])
  })

  it('returns a stable empty list when no line has a scheduled departure', () => {
    const empty = { ...summary, weekdays: Array.from({ length: 7 }, () => []) as PassBiNetworkSummary['weekdays'] }
    expect(nextPassBiSummaryDepartures(empty, Date.parse('2026-12-04T12:00:00Z'))).toEqual([])
  })

})

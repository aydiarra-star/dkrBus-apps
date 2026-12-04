import { describe, expect, it } from 'vitest'
import { indexPassBiFeed, nextPassBiNetworkDeparture, type PassBiFeed } from './passbiCountdown'

const feed = {
  meta: {
    network: 'DDD', source: 'fixture', source_commit: 'test', source_date: '2026-12-04',
    source_sha256: 'x', source_bytes: 1, derived_archive_bytes: 1, derived_archive_sha256: 'x',
    source_valid_from: '2026-01-01', source_valid_to: '2026-12-31',
    operational_status: 'ACTIVE', calendar_mode: 'ROLLING', time_semantics: 'SCHEDULED_ONLY',
    calendar_basis: 'WEEKLY_CALENDAR', operator: 'DDD', trip_count: 1, source_trip_count: 1,
    stop_time_count: 2, source_stop_time_count: 2, unmapped_stop_time_count: 0,
    trip_without_stop_times: 0, trip_quarantined: 0, trip_flagged: 0,
    normalized_midnight_trip_count: 0, quarantined_trip_reasons: {},
  },
  routes: [['r1', '12', 'Dakar - Rufisque', 3]],
  stops: [['s1', 'Petersen', 14.67, -17.43, 1], ['s2', 'Rufisque', 14.72, -17.27, 1]],
  services: [['weekday', 16, '20260101', '20261231']],
  exceptions: [],
  trips: [['t1', 0, 0, '0', 'Rufisque']],
  stop_times: [
    [0, 0, 1, 44700, 44700, 0],
    [0, 1, 2, 47700, 47700, 0],
  ],
  unmapped_stop_times: [],
  quarantined_trip_indexes: [],
} as unknown as PassBiFeed

describe('nextPassBiNetworkDeparture', () => {
  it('returns the next scheduled, boardable departure and its stop', () => {
    const now = Date.parse('2026-12-04T12:00:00Z')
    const result = nextPassBiNetworkDeparture(feed, indexPassBiFeed(feed), now)
    expect(result?.route.short).toBe('12')
    expect(result?.stopName).toBe('Petersen')
    expect(result?.at).toBe(Date.parse('2026-12-04T12:25:00Z'))
  })

  it('keeps a countdown for the next weekly service beyond seven days', () => {
    const weekly = {
      ...feed,
      services: [['sunday', 64, '20260101', '20261231']],
    } as unknown as PassBiFeed
    const now = Date.parse('2026-11-22T13:00:00Z')
    const result = nextPassBiNetworkDeparture(weekly, indexPassBiFeed(weekly), now)
    expect(result?.at).toBe(Date.parse('2026-11-29T12:25:00Z'))
  })

  it('returns null when the network has no boardable departures', () => {
    const empty = { ...feed, stop_times: [] } as PassBiFeed
    expect(nextPassBiNetworkDeparture(empty, indexPassBiFeed(empty), Date.parse('2026-12-04T12:00:00Z'))).toBeNull()
  })
})

import { describe, expect, it } from 'vitest'
import { indexPassBiFeed, nextPassBiDeparturesAtStop, passBiServiceActive, passBiFeedUrl, type PassBiFeed } from './passbiCountdown'

const monday = Date.UTC(2026, 10, 30)
const feed = (overrides: Partial<PassBiFeed> = {}): PassBiFeed => ({
  meta: {
    network: 'DDD', source: 'PassBi', source_commit: 'a'.repeat(40), source_date: '2026-02-10',
    source_sha256: 'b'.repeat(64), source_bytes: 10, derived_archive_bytes: 9, derived_archive_sha256: 'c'.repeat(64), source_valid_from: '2022-01-01',
    source_valid_to: '2023-12-31', operational_status: 'ACTIVE', calendar_mode: 'ROLLING',
    time_semantics: 'SCHEDULED_ONLY', operator: 'DDD', trip_count: 3, source_trip_count: 4, stop_time_count: 6, source_stop_time_count: 6, unmapped_stop_time_count: 0, trip_flagged: 2, calendar_basis: 'WEEKLY_CALENDAR',
    trip_without_stop_times: 1, trip_quarantined: 1, normalized_midnight_trip_count: 0, quarantined_trip_reasons: { DUPLICATE_STOP_SEQUENCE: 1 },
  },
  routes: [['DDD_07', '7', 'Gare Palais - Parcelles', 3]],
  stops: [['PETERSEN', 'Petersen', 14.67, -17.43, 1], ['LIBERTE', 'Liberté 6', 14.72, -17.45, 1]],
  services: [['WEEKDAY', 1, '20220101', '20231231']],
  exceptions: [],
  trips: [
    ['trip-a', 0, 0, '0', ''],
    ['trip-b', 0, 0, '1', ''],
    ['trip-invalid', 0, 0, '0', ''],
  ],
  stop_times: [
    [0, 0, 1, 8 * 3600, 8 * 3600, 0],
    [0, 1, 2, 8 * 3600 + 600, 8 * 3600 + 600, 0],
    [1, 0, 1, 8 * 3600 + 1800, 8 * 3600 + 1800, 0],
    [1, 1, 2, 8 * 3600 + 2400, 8 * 3600 + 2400, 0],
    [2, 0, 1, 9 * 3600, 9 * 3600, 0],
    [2, 0, 1, 9 * 3600 + 60, 9 * 3600 + 60, 0],
  ],
  unmapped_stop_times: [],
  quarantined_trip_indexes: [2],
  ...overrides,
  unmapped_stop_times: overrides.unmapped_stop_times ?? [],
})

describe('PassBi rolling scheduled countdown', () => {
  it('resolves compressed feed assets under the GitHub Pages base path', () => {
    expect(passBiFeedUrl('DDD', '/dkrBus-apps/')).toBe('/dkrBus-apps/data/passbi/ddd.json.gz')
    expect(passBiFeedUrl('TER', '/')).toBe('/data/passbi/ter.json.gz')
  })

  it('uses the weekly mask after the original source end date', () => {
    const data = feed()
    expect(passBiServiceActive(data, indexPassBiFeed(data), 0, monday)).toBe(true)
  })

  it('lets a dated exception override the rolling weekly pattern', () => {
    const data = feed({ exceptions: [['WEEKDAY', '20261130', 2]] })
    expect(passBiServiceActive(data, indexPassBiFeed(data), 0, monday)).toBe(false)
    const added = feed({ exceptions: [['WEEKDAY', '20261201', 1]] })
    expect(passBiServiceActive(added, indexPassBiFeed(added), 0, monday + 86_400_000)).toBe(true)
  })

  it('returns one next departure per exact GTFS direction and never invents Aller/Retour', () => {
    const data = feed()
    const result = nextPassBiDeparturesAtStop(data, indexPassBiFeed(data), 0, monday + 7 * 3600_000)
    expect(result).toHaveLength(2)
    expect(result.map(item => item.directionId).sort()).toEqual(['0', '1'])
    expect(result.every(item => item.headsign === 'Liberté 6')).toBe(true)
    expect(new Set(result.map(item => item.directionKey)).size).toBe(2)
  })

  it('uses the trip terminal stop to keep blank-direction trips separate', () => {
    const data = feed({
      stops: [
        ['ORIGIN', 'Origin', 14.67, -17.43, 1],
        ['NORTH', 'North terminal', 14.72, -17.45, 1],
        ['SOUTH', 'South terminal', 14.73, -17.46, 1],
      ],
      trips: [['north-trip', 0, 0, '', ''], ['south-trip', 0, 0, '', '']],
      stop_times: [
        [0, 0, 1, 8 * 3600, 8 * 3600, 0], [0, 1, 2, 8 * 3600 + 600, 8 * 3600 + 600, 0],
        [1, 0, 1, 8 * 3600 + 300, 8 * 3600 + 300, 0], [1, 2, 2, 8 * 3600 + 900, 8 * 3600 + 900, 0],
      ],
      quarantined_trip_indexes: [],
    })
    const result = nextPassBiDeparturesAtStop(data, indexPassBiFeed(data), 0, monday + 7 * 3600_000)
    expect(result).toHaveLength(2)
    expect(result.map(item => item.headsign).sort()).toEqual(['North terminal', 'South terminal'])
    expect(result.every(item => item.directionId === '')).toBe(true)
  })

  it('includes a previous-service-day trip with a GTFS time after midnight', () => {
    const data = feed({
      services: [['MONDAY', 1, '20220101', '20231231']],
      trips: [['overnight', 0, 0, '', '']],
      stop_times: [
        [0, 0, 1, 24 * 3600 + 10 * 60, 24 * 3600 + 10 * 60, 0],
        [0, 1, 2, 24 * 3600 + 20 * 60, 24 * 3600 + 20 * 60, 0],
      ],
      quarantined_trip_indexes: [],
    })
    const tuesday = monday + 86_400_000
    const result = nextPassBiDeparturesAtStop(data, indexPassBiFeed(data), 0, tuesday + 5 * 60_000)
    expect(result).toHaveLength(1)
    expect(result[0].at).toBe(tuesday + 10 * 60_000)
    expect(result[0].headsign).toBe('Liberté 6')
  })

  it('does not count calls where GTFS forbids pickup or requires booking', () => {
    const data = feed({
      stop_times: [
        [0, 0, 1, 8 * 3600, 8 * 3600, 1],
        [0, 1, 2, 8 * 3600 + 600, 8 * 3600 + 600, 0],
      ],
      trips: [['trip-a', 0, 0, '0', '']],
      quarantined_trip_indexes: [],
    })
    expect(nextPassBiDeparturesAtStop(data, indexPassBiFeed(data), 0, monday + 7 * 3600_000)).toEqual([])
  })

  it('does not show a terminus arrival as a boardable departure', () => {
    const data = feed()
    expect(nextPassBiDeparturesAtStop(data, indexPassBiFeed(data), 1, monday + 7 * 3600_000)).toEqual([])
  })

  it('excludes trips whose stop order is quarantined', () => {
    const data = feed({
      trips: [['trip-invalid', 0, 0, '0', '']],
      stop_times: [[0, 0, 1, 9 * 3600, 9 * 3600, 0], [0, 0, 1, 9 * 3600 + 60, 9 * 3600 + 60, 0]],
      quarantined_trip_indexes: [0],
    })
    expect(nextPassBiDeparturesAtStop(data, indexPassBiFeed(data), 0, monday + 7 * 3600_000)).toEqual([])
  })

  it('looks ahead through the rolling seven-day window without using old exception dates as current service', () => {
    const data = feed({
      services: [['MONDAY', 1, '20220101', '20231231']],
      trips: [['next-monday', 0, 0, '', '']],
      stop_times: [[0, 0, 1, 6 * 3600, 6 * 3600, 0], [0, 1, 2, 6 * 3600 + 600, 6 * 3600 + 600, 0]],
      quarantined_trip_indexes: [],
    })
    const tuesday = monday + 86_400_000 + 12 * 3600_000
    const result = nextPassBiDeparturesAtStop(data, indexPassBiFeed(data), 0, tuesday)
    expect(result).toHaveLength(1)
    expect(result[0].at).toBe(monday + 7 * 86_400_000 + 6 * 3600_000)
  })
})

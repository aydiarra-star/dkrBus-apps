import { describe, expect, it } from 'vitest'
import { DDD_233_SERVICE } from '../data/ddd233ServiceCadence'

describe('DDD 233 owner-confirmed service cadence', () => {
  it('applies the same cadence to both directions', () => {
    expect(DDD_233_SERVICE.appliesToBothDirections).toBe(true)
    expect(DDD_233_SERVICE.directions).toEqual(['outbound', 'inbound'])
  })
  it('keeps the three service-day windows and headways exact', () => {
    expect(DDD_233_SERVICE.days).toEqual({
      weekday: { first: '07:00', last: '21:00', headwayMinutes: 15 },
      saturday: { first: '07:30', last: '20:50', headwayMinutes: 20 },
      sunday: { first: '08:00', last: '20:55', headwayMinutes: 25 },
    })
  })
  it('explicitly prevents using cadence as per-stop timetable data', () => {
    expect(DDD_233_SERVICE.limitations).toContain('Must not generate stop countdowns or SourceGrid profiles.')
  })
})

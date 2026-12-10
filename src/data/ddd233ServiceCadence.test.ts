import { describe, expect, it } from 'vitest'
import { DDD_233_SERVICE } from './ddd233ServiceCadence'

describe('DDD 233 owner-confirmed service cadence', () => {
  it('keeps the confirmed operating windows and headways for every day class', () => {
    expect(DDD_233_SERVICE.days).toEqual({
      weekday: { first: '07:00', last: '21:00', headwayMinutes: 15 },
      saturday: { first: '07:30', last: '20:50', headwayMinutes: 20 },
      sunday: { first: '08:00', last: '20:55', headwayMinutes: 25 },
    })
  })

  it('applies the same line-level cadence to both directions', () => {
    expect(DDD_233_SERVICE.appliesToBothDirections).toBe(true)
    expect(DDD_233_SERVICE.directions).toEqual(['outbound', 'inbound'])
    expect(DDD_233_SERVICE.status).toBe('owner-confirmed-line-level')
  })

  it('does not present line headways as stop-level passage times', () => {
    expect(DDD_233_SERVICE.limitations).toContain('No exact departure phase or per-stop elapsed times supplied.')
    expect(DDD_233_SERVICE.limitations).toContain('Must not generate stop countdowns or SourceGrid profiles.')
  })
})

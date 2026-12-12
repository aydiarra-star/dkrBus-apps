import { describe, expect, it } from 'vitest'
import {
  countdownLabel,
  isMaritimeServiceFinished,
  nextF1Departure,
  nextIntervalDeparture,
} from './maritime'

describe('maritime departure calculations', () => {
  it('uses Dakar time and returns the first published interval departure', () => {
    const beforeOpening = Date.parse('2026-12-06T05:45:00Z')
    const waiting = nextIntervalDeparture(beforeOpening, '06:00', '18:00', 60)
    expect(waiting?.timestamp).toBe(Date.parse('2026-12-06T06:00:00Z'))
    expect(waiting?.serviceActive).toBe(false)

    const afterOpening = Date.parse('2026-12-06T06:01:00Z')
    const active = nextIntervalDeparture(afterOpening, '06:00', '18:00', 60)
    expect(active?.timestamp).toBe(Date.parse('2026-12-06T07:00:00Z'))
    expect(active?.serviceActive).toBe(true)
  })

  it('preserves the F1 Friday-to-Saturday overnight rotation', () => {
    const friday = Date.parse('2026-12-11T23:31:00Z')
    expect(nextF1Departure(friday, 'outbound')?.timestamp)
      .toBe(Date.parse('2026-12-12T00:00:00Z'))

    const inbound = Date.parse('2026-12-11T23:29:00Z')
    expect(nextF1Departure(inbound, 'inbound')?.timestamp)
      .toBe(Date.parse('2026-12-11T23:30:00Z'))
  })

  it('preserves the Saturday early-morning F1 rotation', () => {
    const now = Date.parse('2026-12-12T00:30:00Z')
    expect(nextF1Departure(now, 'inbound')?.timestamp)
      .toBe(Date.parse('2026-12-12T00:45:00Z'))
  })

  it('uses the distinct Sunday F1 departure lists', () => {
    const now = Date.parse('2026-12-06T06:00:00Z')
    expect(nextF1Departure(now, 'outbound')?.timestamp)
      .toBe(Date.parse('2026-12-06T07:30:00Z'))
    expect(nextF1Departure(now, 'inbound')?.timestamp)
      .toBe(Date.parse('2026-12-06T07:00:00Z'))
  })

  it('formats countdowns in minutes without seconds', () => {
    const now = Date.parse('2026-12-06T05:45:00Z')
    const departure = nextIntervalDeparture(now, '06:00', '18:00', 60)
    expect(countdownLabel(departure, now)).toBe('15 min')
    expect(countdownLabel(null, now)).toBe('Départ non publié')
  })

  it('marks the maritime end-of-service window consistently', () => {
    expect(isMaritimeServiceFinished(Date.parse('2026-12-06T22:59:00Z'))).toBe(false)
    expect(isMaritimeServiceFinished(Date.parse('2026-12-06T23:01:00Z'))).toBe(true)
  })
})

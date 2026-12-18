import { describe, expect, it } from 'vitest'
import {
  countdownLabel,
  isMaritimeServiceFinished,
  MARITIME_SCHEDULE_EVIDENCE,
  nextF1Departure,
  nextCosamaDeparture,
  nextIntervalDeparture,
} from './maritime'

describe('maritime departure calculations', () => {
  it('records official evidence for F1 without pretending F2-F4 are verified', () => {
    expect(MARITIME_SCHEDULE_EVIDENCE.F1.status).toBe('VERIFIED')
    expect(MARITIME_SCHEDULE_EVIDENCE.F1.authority).toBe('Port Autonome de Dakar')
    expect(MARITIME_SCHEDULE_EVIDENCE.F1.verifiedAt).toBe('2026-12-12')
    expect(MARITIME_SCHEDULE_EVIDENCE.F2.status).toBe('UNKNOWN')
    expect(MARITIME_SCHEDULE_EVIDENCE.F3.status).toBe('UNKNOWN')
    expect(MARITIME_SCHEDULE_EVIDENCE.F4.status).toBe('UNKNOWN')
    expect(MARITIME_SCHEDULE_EVIDENCE.COSAMA.status).toBe('VERIFIED')
    expect(MARITIME_SCHEDULE_EVIDENCE.COSAMA.authority).toContain('COSAMA')
  })

  it('uses COSAMA published weekly departures in both directions and keeps Aguène complementary', () => {
    const monday = Date.parse('2026-12-14T08:00:00Z')
    const outbound = nextCosamaDeparture(monday, 'outbound')
    expect(outbound?.timestamp).toBe(Date.parse('2026-12-15T20:00:00Z'))
    expect(outbound?.label).toContain('Aline Sitoé Diatta')

    const thursday = Date.parse('2026-12-17T08:00:00Z')
    const inbound = nextCosamaDeparture(thursday, 'inbound')
    expect(inbound?.timestamp).toBe(Date.parse('2026-12-17T13:00:00Z'))
    expect(inbound?.label).toContain('Aline Sitoé Diatta')

    const friday = Date.parse('2026-12-18T08:00:00Z')
    const complementary = nextCosamaDeparture(friday, 'inbound')
    expect(complementary?.timestamp).toBe(Date.parse('2026-12-18T13:00:00Z'))
    expect(complementary?.label).toContain('Aguène')
    expect(complementary?.label).toContain('complémentaire')
  })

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

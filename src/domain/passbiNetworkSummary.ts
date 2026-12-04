import { dakarDayStart } from './passbiCountdown'

export interface PassBiNetworkSummary {
  network: 'DDD' | 'AFTU'
  calendar_mode: 'ROLLING'
  time_semantics: 'SCHEDULED_ONLY'
  /** Monday-first; each row is [seconds from service-day start, route, stop, route id]. */
  weekdays: [number, string, string, string][][] 
}

export interface PassBiSummaryDeparture {
  at: number
  route: { id: string; short: string }
  stopName: string
}

/** Resolve the next scheduled network-wide departure without loading the full GTFS feed. */
export function nextPassBiSummaryDeparture(summary: PassBiNetworkSummary, now: number): PassBiSummaryDeparture | null {
  if (!Number.isFinite(now) || summary.weekdays.length !== 7) return null
  const day0 = dakarDayStart(now)
  const horizon = day0 + 14 * 86_400_000
  let best: PassBiSummaryDeparture | null = null
  for (let offset = -1; offset < 14; offset++) {
    const dayStart = day0 + offset * 86_400_000
    const weekday = (new Date(dayStart).getUTCDay() + 6) % 7
    const rows = summary.weekdays[weekday] ?? []
    for (const [seconds, routeShort, stopName, routeId] of rows) {
      const at = dayStart + seconds * 1000
      if (at <= now) continue
      if (at >= horizon || (best && at >= best.at)) break
      best = { at, route: { id: routeId, short: routeShort }, stopName }
      break
    }
  }
  return best
}

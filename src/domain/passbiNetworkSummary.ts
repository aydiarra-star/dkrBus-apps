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

/** Resolve the next scheduled departure for each line without loading the full GTFS feed.
 * The compact home display can therefore show several lines at once, rather than
 * switching between one network-wide departure and an empty/loading state.
 */
export function nextPassBiSummaryDepartures(summary: PassBiNetworkSummary, now: number, limit = 3): PassBiSummaryDeparture[] {
  if (!Number.isFinite(now) || summary.weekdays.length !== 7 || !Number.isInteger(limit) || limit < 1) return []
  const day0 = dakarDayStart(now)
  const horizon = day0 + 14 * 86_400_000
  const bestByRoute = new Map<string, PassBiSummaryDeparture>()
  for (let offset = -1; offset < 14; offset++) {
    const dayStart = day0 + offset * 86_400_000
    const weekday = (new Date(dayStart).getUTCDay() + 6) % 7
    const rows = summary.weekdays[weekday] ?? []
    for (const [seconds, routeShort, stopName, routeId] of rows) {
      const at = dayStart + seconds * 1000
      if (at <= now || at >= horizon) continue
      const previous = bestByRoute.get(routeId)
      if (!previous || at < previous.at) {
        bestByRoute.set(routeId, { at, route: { id: routeId, short: routeShort }, stopName })
      }
    }
  }
  // Keep the board physically stable: countdowns tick, but rows must not
  // jump up and down as the next departure time gets closer or passes.
  return [...bestByRoute.values()]
    .sort((a, b) => a.route.short.localeCompare(b.route.short, 'fr', { numeric: true }) || a.route.id.localeCompare(b.route.id))
    .slice(0, limit)
}

/** Backwards-compatible singular helper: preserve the globally earliest next departure. */
export function nextPassBiSummaryDeparture(summary: PassBiNetworkSummary, now: number): PassBiSummaryDeparture | null {
  return nextPassBiSummaryDepartures(summary, now, Number.MAX_SAFE_INTEGER)
    .sort((a, b) => a.at - b.at || a.route.short.localeCompare(b.route.short, 'fr', { numeric: true }))[0] ?? null
}

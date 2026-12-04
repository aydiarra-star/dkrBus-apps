export type PassBiNetwork = 'TER' | 'BRT' | 'DDD' | 'AFTU'
export interface PassBiRouteRow { id: string; short: string; long: string; type: number }
export interface PassBiStopRow { id: string; name: string; lat: number; lon: number; used: number }
export interface PassBiFeed {
  meta: {
    network: PassBiNetwork; source: string; source_commit: string; source_date: string
    source_sha256: string; source_bytes: number; derived_archive_bytes: number; derived_archive_sha256: string
    source_valid_from: string; source_valid_to: string
    operational_status: 'ACTIVE'; calendar_mode: 'ROLLING'; time_semantics: 'SCHEDULED_ONLY'; calendar_basis: string
    operator: string; trip_count: number; source_trip_count: number; stop_time_count: number; source_stop_time_count: number; unmapped_stop_time_count: number; trip_without_stop_times: number
    trip_quarantined: number; trip_flagged: number; normalized_midnight_trip_count: number; quarantined_trip_reasons: Record<string, number>
  }
  routes: [string, string, string, number][]
  stops: [string, string, number, number, number][]
  services: [string, number, string, string][]
  exceptions: [string, string, number][]
  trips: [string, number, number, string, string][]
  stop_times: [number, number, number, number | null, number | null, number][]
  unmapped_stop_times: Record<string, string>[]
  quarantined_trip_indexes: number[]
}
export interface PassBiDeparture {
  route: PassBiRouteRow
  directionId: string
  directionKey: string
  headsign: string
  at: number
  tripId: string
}

const DAY_MS = 86_400_000
export interface PassBiIndex {
  rowsByStop: ReadonlyMap<number, readonly PassBiFeed['stop_times'][number][]>
  rowsByDeparture: readonly PassBiFeed['stop_times'][number][]
  lastSequenceByTrip: readonly number[]
  lastStopByTrip: readonly number[]
  quarantinedTrips: ReadonlySet<number>
  exceptionsByService: ReadonlyMap<string, ReadonlyMap<string, number>>
}

export function indexPassBiFeed(feed: PassBiFeed): PassBiIndex {
  const rowsByStop = new Map<number, PassBiFeed['stop_times'][number][]>()
  const rowsByDeparture: PassBiFeed['stop_times'][number][] = []
  const lastSequenceByTrip = Array<number>(feed.trips.length).fill(-Infinity)
  const lastStopByTrip = Array<number>(feed.trips.length).fill(-1)
  for (const row of feed.stop_times) {
    const [tripIndex, stopIndex, sequence] = row
    const bucket = rowsByStop.get(stopIndex) ?? []
    bucket.push(row)
    if (row[4] !== null && row[4] >= 0 && row[5] === 0) rowsByDeparture.push(row)
    rowsByStop.set(stopIndex, bucket)
    if (sequence >= (lastSequenceByTrip[tripIndex] ?? -Infinity)) {
      lastSequenceByTrip[tripIndex] = sequence
      lastStopByTrip[tripIndex] = stopIndex
    }
  }
  rowsByDeparture.sort((a, b) => (a[4] ?? Infinity) - (b[4] ?? Infinity))
  const exceptionsByService = new Map<string, Map<string, number>>()
  for (const [serviceId, date, kind] of feed.exceptions) {
    const dates = exceptionsByService.get(serviceId) ?? new Map<string, number>()
    dates.set(date, kind)
    exceptionsByService.set(serviceId, dates)
  }
  return {
    rowsByStop, rowsByDeparture, lastSequenceByTrip, lastStopByTrip, quarantinedTrips: new Set(feed.quarantined_trip_indexes),
    exceptionsByService,
  }
}

export function dakarDayStart(now: number): number {
  // Dakar is UTC+0. Using UTC here avoids the traveller's device timezone.
  const date = new Date(now)
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
}

export function passBiServiceActive(feed: PassBiFeed, index: PassBiIndex, serviceIndex: number, dayStart: number): boolean {
  const service = feed.services[serviceIndex]
  if (!service) return false
  const day = new Date(dayStart)
  const dateKey = `${day.getUTCFullYear().toString().padStart(4, '0')}${(day.getUTCMonth() + 1).toString().padStart(2, '0')}${day.getUTCDate().toString().padStart(2, '0')}`
  const exception = index.exceptionsByService.get(service[0])?.get(dateKey)
  if (exception !== undefined) return exception === 1
  const mondayIndex = (day.getUTCDay() + 6) % 7
  return (service[1] & (1 << mondayIndex)) !== 0
}

/** One next scheduled, boardable departure per exact PassBi route/direction.
 * Trips with ambiguous order or invalid times are quarantined; no direction
 * is inferred from route numbers, endpoint names or direction_id values.
 */
export function nextPassBiDeparturesAtStop(feed: PassBiFeed, index: PassBiIndex, stopIndex: number, now: number): PassBiDeparture[] {
  if (!Number.isInteger(stopIndex) || stopIndex < 0 || stopIndex >= feed.stops.length || !Number.isFinite(now)) return []
  const rowsAtStop = index.rowsByStop.get(stopIndex)
  if (!rowsAtStop?.length) return []
  const day0 = dakarDayStart(now)
  const horizon = day0 + 7 * DAY_MS
  const best = new Map<string, PassBiDeparture>()
  // A trip may start on the previous service day and have a GTFS time >=24:00.
  // Include yesterday so a 24:10 stop call can appear at 00:05 today.
  for (let offset = -1; offset < 7; offset++) {
    const dayStart = day0 + offset * DAY_MS
    for (const row of rowsAtStop) {
      const [tripIndex, , sequence, , departureSec, pickupType] = row
      if (index.quarantinedTrips.has(tripIndex) || departureSec === null || departureSec < 0 || pickupType !== 0) continue
      if ((index.lastSequenceByTrip[tripIndex] ?? sequence) <= sequence) continue
      const trip = feed.trips[tripIndex]
      if (!trip || trip[1] < 0 || !passBiServiceActive(feed, index, trip[2], dayStart)) continue
      const route = feed.routes[trip[1]]
      if (!route) continue
      const at = dayStart + departureSec * 1000
      if (at < now || at >= horizon) continue
      const terminalIndex = index.lastStopByTrip[tripIndex] ?? -1
      const terminal = terminalIndex >= 0 ? feed.stops[terminalIndex] : undefined
      const headsign = trip[4] || terminal?.[1] || ''
      // direction_id is retained verbatim; when it is blank, the actual final
      // stop ID from this trip's stop_times keeps distinct directions separate.
      const directionKey = JSON.stringify([trip[3] || '', terminal?.[0] || 'unknown'])
      const key = JSON.stringify([route[0], directionKey])
      const existing = best.get(key)
      if (!existing || at < existing.at) {
        best.set(key, {
          route: { id: route[0], short: route[1], long: route[2], type: route[3] },
          directionId: trip[3], directionKey, headsign, at, tripId: trip[0],
        })
      }
    }
  }
  return [...best.values()].sort((a, b) => a.at - b.at || a.route.id.localeCompare(b.route.id))
}

export function passBiFeedUrl(network: PassBiNetwork, baseUrl: string): string {
  return `${baseUrl.replace(/\/?$/, '/')}data/passbi/${network.toLowerCase()}.json.gz`
}

export interface PassBiNetworkDeparture extends PassBiDeparture { stopName: string }

/** Earliest boardable scheduled departure anywhere on a network, for the
 * compact network tile. This is a network-wide indicator, not a live vehicle
 * prediction; stop-specific departures remain available in the detailed board.
 */
export function nextPassBiNetworkDeparture(feed: PassBiFeed, index: PassBiIndex, now: number): PassBiNetworkDeparture | null {
  if (!Number.isFinite(now)) return null
  const day0 = dakarDayStart(now)
  const horizon = day0 + 14 * DAY_MS
  let best: PassBiNetworkDeparture | null = null
  // Keep the compact tile useful when a network operates only on a weekly
  // service day: a departure exactly one week away must remain discoverable.
  // The index is sorted once by departure second; stop at the first valid
  // boardable call for each service day.
  for (let offset = -1; offset < 14; offset++) {
    const dayStart = day0 + offset * DAY_MS
    for (const row of index.rowsByDeparture) {
      const [tripIndex, stopIndex, sequence, , departureSec] = row
      const at = dayStart + departureSec! * 1000
      if (at <= now) continue
      if (at >= horizon || (best && at >= best.at)) break
      if (index.quarantinedTrips.has(tripIndex) || (index.lastSequenceByTrip[tripIndex] ?? sequence) <= sequence) continue
      const trip = feed.trips[tripIndex]
      if (!trip || trip[1] < 0 || !passBiServiceActive(feed, index, trip[2], dayStart)) continue
      const route = feed.routes[trip[1]]
      const stop = feed.stops[stopIndex]
      if (!route || !stop) continue
      const terminalIndex = index.lastStopByTrip[tripIndex] ?? -1
      const terminal = terminalIndex >= 0 ? feed.stops[terminalIndex] : undefined
      best = {
        route: { id: route[0], short: route[1], long: route[2], type: route[3] },
        directionId: trip[3], directionKey: JSON.stringify([trip[3] || '', terminal?.[0] || 'unknown']),
        headsign: trip[4] || terminal?.[1] || '', at, tripId: trip[0], stopName: stop[1],
      }
      break
    }
  }
  return best
}

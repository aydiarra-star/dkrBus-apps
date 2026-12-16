import type { StopOption } from '../domain/stops'

export interface ResolvedRouteEndpoint {
  /** Stable catalogue identity; never a display name alone. */
  id: string
  label: string
  kind: StopOption['kind']
  networkId: StopOption['networkId']
  stopId: string | null
  snapshotId?: string
  lat: number
  lon: number
}

export type EndpointResolution =
  | { status: 'resolved'; endpoint: ResolvedRouteEndpoint }
  | { status: 'ambiguous'; candidates: ResolvedRouteEndpoint[] }
  | { status: 'unresolved'; reason: 'no-match' | 'not-selectable' | 'invalid-coordinates' }

/**
 * Resolve only explicit catalogue candidates. Similar names are not merged:
 * duplicate stop names remain ambiguous until the passenger chooses an ID.
 * A map coordinate without a selectable, identified catalogue place is not
 * promoted to a platform or a walkable access point.
 */
export function resolveEndpointCandidates(options: readonly StopOption[]): EndpointResolution {
  const unique = new Map<string, StopOption>()
  for (const option of options) {
    if (option.selectable) unique.set(option.value, option)
  }

  const candidates: ResolvedRouteEndpoint[] = []
  let invalidCoordinates = false
  for (const option of unique.values()) {
    const { lat, lon } = option
    if (lat === null || lon === null || !Number.isFinite(lat) || !Number.isFinite(lon)
      || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
      invalidCoordinates = true
      continue
    }
    candidates.push({
      id: option.value,
      label: option.label,
      kind: option.kind,
      networkId: option.networkId,
      stopId: option.stopId,
      ...(option.snapshotId ? { snapshotId: option.snapshotId } : {}),
      lat,
      lon,
    })
  }

  if (candidates.length === 1) return { status: 'resolved', endpoint: candidates[0] }
  if (candidates.length > 1) return { status: 'ambiguous', candidates }
  if (invalidCoordinates) return { status: 'unresolved', reason: 'invalid-coordinates' }
  if (options.some(option => !option.selectable)) return { status: 'unresolved', reason: 'not-selectable' }
  return { status: 'unresolved', reason: 'no-match' }
}

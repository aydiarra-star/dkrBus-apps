import type { RemoteMobilityGraph } from '../domain/mobilityKnowledge'

const BUS_NETWORKS = new Set(['ddd', 'aftu', 'tata'])
export const MAX_GPS_REFERENCE_DISTANCE_METERS = 250
const GPS_TIE_MARGIN_METERS = 15

type GeographicMatch = { stopName: string; distanceMeters: number }
type ResolvedCandidateEndpoint = { stopId: string; geographicMatch?: GeographicMatch } | { name: string } | null

/** Decode the EWKB Point emitted by PostGIS for a geography(Point, 4326). */
export function parseDocumentaryPoint(location: unknown): { lat: number; lng: number } | null {
  if (typeof location === 'string') {
    const hex = location.trim().replace(/^\\x/i, '')
    if (/^(?:[0-9a-f]{2})+$/i.test(hex) && hex.length >= 50) {
      try {
        const bytes = Uint8Array.from(hex.match(/.{2}/g)!, pair => Number.parseInt(pair, 16))
        const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
        const littleEndian = bytes[0] === 1
        if (!littleEndian && bytes[0] !== 0) return null
        const type = view.getUint32(1, littleEndian)
        if ((type & 0xff) !== 1) return null
        const hasSrid = (type & 0x20000000) !== 0
        const srid = hasSrid ? view.getUint32(5, littleEndian) : 4326
        if (srid !== 4326) return null
        const offset = hasSrid ? 9 : 5
        if (bytes.length < offset + 16) return null
        const lng = view.getFloat64(offset, littleEndian)
        const lat = view.getFloat64(offset + 8, littleEndian)
        return validDakarPoint(lat, lng) ? { lat, lng } : null
      } catch {
        return null
      }
    }
    try {
      const parsed: unknown = JSON.parse(location)
      return parseDocumentaryPoint(parsed)
    } catch {
      const match = location.match(/^SRID=4326;POINT\s*\(\s*(-?[\d.]+)\s+(-?[\d.]+)\s*\)$/i)
      if (!match) return null
      const lng = Number(match[1]), lat = Number(match[2])
      return validDakarPoint(lat, lng) ? { lat, lng } : null
    }
  }
  if (typeof location === 'object' && location !== null && 'coordinates' in location) {
    const coordinates = (location as { coordinates?: unknown }).coordinates
    if (Array.isArray(coordinates) && coordinates.length >= 2) {
      const lng = Number(coordinates[0]), lat = Number(coordinates[1])
      return validDakarPoint(lat, lng) ? { lat, lng } : null
    }
  }
  return null
}

function validDakarPoint(lat: number, lng: number): boolean {
  return Number.isFinite(lat) && Number.isFinite(lng)
    && lat >= 12 && lat <= 17 && lng >= -18 && lng <= -11
}

function haversineMeters(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const radians = (value: number) => value * Math.PI / 180
  const dLat = radians(b.lat - a.lat), dLng = radians(b.lng - a.lng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(radians(a.lat)) * Math.cos(radians(b.lat)) * Math.sin(dLng / 2) ** 2
  return 6_371_000 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))
}

/** Resolve only stable documentary IDs; a stale ID never falls back to its label. */
export function resolveDocumentaryStopId(
  graph: Pick<RemoteMobilityGraph, 'reference_stops'>,
  endpoint: { stopId?: string; label?: string },
): { stopId: string } | { name: string } | null {
  if (endpoint.stopId) {
    return graph.reference_stops.some((stop) => stop.id === endpoint.stopId) ? { stopId: endpoint.stopId } : null
  }
  const label = endpoint.label?.trim()
  if (!label || /^(ma position|point choisi sur la carte|point de départ|destination)$/i.test(label)) return null
  return { name: label }
}

/**
 * Geographic reference IDs may belong to a different catalogue namespace.
 * GPS is matched only to a nearby geolocated bus-network reference and remains
 * a documentary candidate: the coordinate is not proof of a bus platform or access.
 */
export function resolveCandidateEndpoint(
  graph: Pick<RemoteMobilityGraph, 'reference_stops' | 'stop_network_memberships'>,
  endpoint: { kind?: string; stopId?: string; label?: string; lat?: number; lng?: number },
): ResolvedCandidateEndpoint {
  if (endpoint.kind === 'map') {
    if (!Number.isFinite(endpoint.lat) || !Number.isFinite(endpoint.lng)
      || !validDakarPoint(endpoint.lat!, endpoint.lng!)) return null
    const membershipByStop = new Map(graph.stop_network_memberships.map(item => [item.stop_id, item]))
    const matches = graph.reference_stops.flatMap(stop => {
      if (!['candidate', 'verified', 'published'].includes(stop.status ?? '')) return []
      const membership = membershipByStop.get(stop.id)
      if (!membership?.has_geolocation || !membership.network_codes.some(code => BUS_NETWORKS.has(code))) return []
      const point = parseDocumentaryPoint(stop.location)
      if (!point) return []
      const distanceMeters = haversineMeters({ lat: endpoint.lat!, lng: endpoint.lng! }, point)
      return distanceMeters <= MAX_GPS_REFERENCE_DISTANCE_METERS
        ? [{ stop, distanceMeters }]
        : []
    }).sort((a, b) => a.distanceMeters - b.distanceMeters)
    if (!matches.length) return null
    if (matches[1] && matches[1].distanceMeters - matches[0].distanceMeters < GPS_TIE_MARGIN_METERS) return null
    return {
      stopId: matches[0].stop.id,
      geographicMatch: { stopName: matches[0].stop.canonical_name, distanceMeters: Math.round(matches[0].distanceMeters) },
    }
  }
  if (endpoint.kind === 'documentary') return resolveDocumentaryStopId(graph, endpoint)
  if (endpoint.kind === 'reference' || endpoint.kind === 'published') {
    // These IDs belong to the geographic catalogue/snapshot, not necessarily
    // to reference_stops. Use an exact canonical name/declared alias; duplicate
    // matches remain ambiguous in the candidate topology planner.
    return resolveDocumentaryStopId(graph, { label: endpoint.label })
  }
  if (endpoint.stopId) return resolveDocumentaryStopId(graph, endpoint)
  return resolveDocumentaryStopId(graph, { label: endpoint.label })
}

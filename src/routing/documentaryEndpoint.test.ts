import { describe, expect, it } from 'vitest'
import { MAX_GPS_REFERENCE_DISTANCE_METERS, parseDocumentaryPoint, resolveCandidateEndpoint } from './documentaryEndpoint'
import type { RemoteMobilityGraph } from '../domain/mobilityKnowledge'

const COLOBANE_EWKB = '0101000020E610000004B40820107131C0FC9F0D0A94662D40'

function graph(): Pick<RemoteMobilityGraph, 'reference_stops' | 'stop_network_memberships'> {
  return {
    reference_stops: [
      { id: 'colobane', canonical_name: 'Colobane', status: 'candidate', location: COLOBANE_EWKB },
      { id: 'ter-only', canonical_name: 'TER only', status: 'candidate', location: COLOBANE_EWKB },
      { id: 'unlocated', canonical_name: 'Geolocation flag missing', status: 'candidate', location: COLOBANE_EWKB },
    ],
    stop_network_memberships: [
      { stop_id: 'colobane', network_codes: ['ddd'], line_codes: ['DDD 18'], direction_codes: ['published_circuit_candidate'], has_geolocation: true, interchange_status: 'shared_reference_geolocated_candidate', physical_interchange_verified: false },
      { stop_id: 'ter-only', network_codes: ['ter'], line_codes: ['TER'], direction_codes: ['Dakar → Diamniadio'], has_geolocation: true, interchange_status: 'single_network_reference', physical_interchange_verified: false },
      { stop_id: 'unlocated', network_codes: ['aftu'], line_codes: ['AFTU 37'], direction_codes: ['outbound_candidate'], has_geolocation: false, interchange_status: 'single_network_reference', physical_interchange_verified: false },
    ],
  }
}

describe('documentary GPS endpoint resolution', () => {
  it('decodes the PostGIS EWKB point with its SRID', () => {
    expect(parseDocumentaryPoint(COLOBANE_EWKB)).toEqual({ lat: 14.7003482, lng: -17.4416523 })
  })

  it('accepts PostGIS EWKT when the transport serializes a geography as text', () => {
    expect(parseDocumentaryPoint('SRID=4326;POINT(-17.4416523 14.7003482)'))
      .toEqual({ lat: 14.7003482, lng: -17.4416523 })
  })

  it('matches a GPS point only to a nearby bus-network reference stop', () => {
    const resolved = resolveCandidateEndpoint(graph(), { kind: 'map', lat: 14.7003482, lng: -17.4416523 })
    expect(resolved).toEqual({
      stopId: 'colobane',
      geographicMatch: { stopName: 'Colobane', distanceMeters: 0 },
    })
  })

  it('does not use rail-only, unlocated, out-of-range or ambiguous references', () => {
    expect(resolveCandidateEndpoint(graph(), { kind: 'map', lat: 14.7003482, lng: -17.4416523 + 0.02 })).toBeNull()
    expect(resolveCandidateEndpoint(graph(), { kind: 'map', lat: 48.8566, lng: 2.3522 })).toBeNull()
    const ambiguous = graph()
    ambiguous.reference_stops.push({ id: 'colobane-nearby', canonical_name: 'Colobane nearby', status: 'candidate', location: '0101000020E610000004B40820107131C0FC9F0D0A94662D40' })
    ambiguous.stop_network_memberships.push({ stop_id: 'colobane-nearby', network_codes: ['aftu'], line_codes: ['AFTU 37'], direction_codes: ['outbound_candidate'], has_geolocation: true, interchange_status: 'single_network_reference', physical_interchange_verified: false })
    expect(resolveCandidateEndpoint(ambiguous, { kind: 'map', lat: 14.7003482, lng: -17.4416523 })).toBeNull()
  })

  it('keeps the geographic matching radius deliberately small', () => {
    expect(MAX_GPS_REFERENCE_DISTANCE_METERS).toBe(250)
  })
})

import { describe, expect, it } from 'vitest'
import type { RemoteMobilityGraph } from '../domain/mobilityKnowledge'
import { findCandidateJourneys } from './candidateJourneys'

function graph(options: { sharedId?: string; verified?: boolean; gap?: boolean } = {}): RemoteMobilityGraph {
  const sharedId = options.sharedId ?? 'shared'
  const dddStops = options.gap
    ? [{ id: 'a-call', direction_id: 'ddd-out', stop_id: 'a', stop_sequence: 1, stop: { id: 'a', canonical_name: 'Dakar' } },
      { id: 'gap-call', direction_id: 'ddd-out', stop_id: null as unknown as string, stop_sequence: 2, stop: null },
      { id: 'shared-call', direction_id: 'ddd-out', stop_id: sharedId, stop_sequence: 3, stop: { id: sharedId, canonical_name: 'Colobane' } }]
    : [{ id: 'a-call', direction_id: 'ddd-out', stop_id: 'a', stop_sequence: 1, stop: { id: 'a', canonical_name: 'Dakar' } },
      { id: 'shared-call', direction_id: 'ddd-out', stop_id: sharedId, stop_sequence: 2, stop: { id: sharedId, canonical_name: 'Colobane' } }]
  return {
    generated_at: '2026-12-14T00:00:00Z',
    graph_only: true,
    networks: [{ id: 'n-ddd', code: 'ddd' }, { id: 'n-aftu', code: 'aftu' }],
    lines: [
      { id: 'l-ddd', network_id: 'n-ddd', code: '1', status: 'candidate', source_id: 's-ddd' },
      { id: 'l-aftu', network_id: 'n-aftu', code: '58', status: 'candidate', source_id: 's-aftu' },
    ],
    directions: [
      { id: 'ddd-out', line_id: 'l-ddd', direction_code: 'outbound', status: 'candidate', direction_method: 'source_documented' },
      { id: 'aftu-out', line_id: 'l-aftu', direction_code: 'outbound', status: 'candidate', direction_method: 'source_documented' },
    ],
    ordered_line_stops: [
      ...dddStops,
      { id: 'shared-aftu', direction_id: 'aftu-out', stop_id: sharedId, stop_sequence: 1, stop: { id: sharedId, canonical_name: 'Colobane' } },
      { id: 'b-call', direction_id: 'aftu-out', stop_id: 'b', stop_sequence: 2, stop: { id: 'b', canonical_name: 'Pikine' } },
    ],
    reference_stops: [
      { id: 'a', canonical_name: 'Dakar' },
      { id: sharedId, canonical_name: 'Colobane' },
      { id: 'b', canonical_name: 'Pikine' },
    ],
    stop_network_memberships: [{
      stop_id: sharedId, network_codes: ['ddd', 'aftu'], line_codes: ['1', '58'], direction_codes: ['outbound'],
      has_geolocation: false, interchange_status: options.verified ? 'verified' : 'candidate',
      physical_interchange_verified: options.verified ?? false,
    }],
    service_patterns: [],
    transfers: [],
    data_assertions: [],
    mobility_sources: [
      { id: 's-ddd', name: 'DDD source', url: 'https://example.test/ddd' },
      { id: 's-aftu', name: 'AFTU source', url: 'https://example.test/aftu' },
    ],
  } as RemoteMobilityGraph
}

describe('candidate topology journey search', () => {
  it('finds a two-line candidate through the same canonical stop ID without inventing time or walking', () => {
    const result = findCandidateJourneys(graph(), 'a', 'b')
    expect(result.journeys).toHaveLength(1)
    expect(result.journeys[0]).toMatchObject({
      status: 'candidate',
      timing: null,
      walking: null,
      legs: [
        { network: 'ddd', lineCode: '1', stopIds: ['a', 'shared'] },
        { network: 'aftu', lineCode: '58', stopIds: ['shared', 'b'] },
      ],
      transfers: [{ stopId: 'shared', physicalInterchangeVerified: false, status: 'candidate_unverified' }],
    })
  })

  it('retains the physical interchange evidence separately from candidate service status', () => {
    const result = findCandidateJourneys(graph({ verified: true }), 'a', 'b')
    expect(result.journeys[0].status).toBe('candidate')
    expect(result.journeys[0].transfers[0]).toMatchObject({ physicalInterchangeVerified: true, status: 'verified' })
    expect(result.journeys[0].timing).toBeNull()
  })

  it('never connects different stop IDs merely because their names match', () => {
    const result = findCandidateJourneys(graph({ sharedId: 'ddd-colobane' }), 'a', 'b')
    expect(result).toMatchObject({ journeys: [], reason: 'NO_DOCUMENTED_PATH' })
  })

  it('never bridges a missing stop rank inside a direction', () => {
    const result = findCandidateJourneys(graph({ gap: true }), 'a', 'b')
    expect(result).toMatchObject({ journeys: [], reason: 'NO_DOCUMENTED_PATH' })
  })

  it('rejects invalid limits and unknown endpoint identities', () => {
    expect(findCandidateJourneys(graph(), 'a', 'b', 6)).toMatchObject({ journeys: [], reason: 'INVALID_LIMIT' })
    expect(findCandidateJourneys(graph(), 'unknown', 'b')).toMatchObject({ journeys: [], reason: 'UNKNOWN_ENDPOINT' })
  })
})

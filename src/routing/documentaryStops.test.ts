import { describe, expect, it } from 'vitest'
import type { RemoteMobilityGraph } from '../domain/mobilityKnowledge'
import { buildDocumentaryStopOptions } from './documentaryStops'
import { resolveCandidateEndpoint, resolveDocumentaryStopId } from './documentaryEndpoint'
import { resolveEndpointCandidates } from './endpointResolution'
import { searchStopIndex, GROUP_DOCUMENTARY } from '../domain/stops'

const graph = {
  reference_stops: [
    { id: 'stop-a', canonical_name: 'Gare de Colobane', aliases: ['Colobane gare', 'Gare-Colobane'] },
    { id: 'stop-b', canonical_name: 'Gare de Colobane', aliases: ['Colobane terminus'] },
  ],
  stop_network_memberships: [
    { stop_id: 'stop-a', network_codes: ['aftu'], line_codes: ['30'], direction_codes: [], has_geolocation: false, interchange_status: 'unknown', physical_interchange_verified: false },
  ],
} as unknown as Pick<RemoteMobilityGraph, 'reference_stops' | 'stop_network_memberships'>

describe('documentary route endpoints', () => {
  it('creates selectable coordinate-free options with stable IDs and declared aliases', () => {
    const options = buildDocumentaryStopOptions(graph)
    expect(options).toHaveLength(2)
    expect(options.map((option) => option.value)).toEqual(['documentary:stop-a', 'documentary:stop-b'])
    expect(options[0]).toMatchObject({ kind: 'documentary', selectable: true, stopId: 'stop-a', lat: null, lon: null,
      label: 'Gare de Colobane', keywords: ['Colobane gare', 'Gare-Colobane', '30'],
      hint: expect.stringContaining('position/quai à confirmer') })
    expect(options[0].networkId).toBe('aftu_tata')
  })
  it('makes documentary stops searchable in their own result group by exact names and declared aliases', () => {
    const options = buildDocumentaryStopOptions(graph)
    const exact = searchStopIndex(options, 'Gare de Colobane', 10)
    const alias = searchStopIndex(options, 'Colobane gare', 10)
    expect(exact.some((option) => option.kind === 'documentary' && option.group === GROUP_DOCUMENTARY)).toBe(true)
    expect(alias.map((option) => option.stopId)).toContain('stop-a')
  })
  it('keeps documentary options out of the geographic endpoint resolver', () => {
    const option = buildDocumentaryStopOptions(graph)[0]
    expect(option.lat).toBeNull()
    expect(option.lon).toBeNull()
    expect(resolveEndpointCandidates([option])).toMatchObject({ status: 'unresolved', reason: 'invalid-coordinates' })
  })
  it('keeps same-name records distinct by stable ID', () => {
    const options = buildDocumentaryStopOptions(graph)
    expect(options[0].label).toBe(options[1].label)
    expect(options[0].stopId).not.toBe(options[1].stopId)
    expect(new Set(options.map((option) => option.value)).size).toBe(2)
  })
  it('resolves exact current IDs and rejects stale IDs without name fallback', () => {
    expect(resolveDocumentaryStopId(graph, { stopId: 'stop-a', label: 'Gare de Colobane' })).toEqual({ stopId: 'stop-a' })
    expect(resolveDocumentaryStopId(graph, { stopId: 'deleted-stop', label: 'Gare de Colobane' })).toBeNull()
  })
  it('maps a different geographic catalogue namespace only by an exact unique name, never a map point', () => {
    expect(resolveCandidateEndpoint(graph, { kind: 'reference', stopId: 'local-ter-dakar', label: 'Gare de Colobane' })).toEqual({ name: 'Gare de Colobane' })
    expect(resolveCandidateEndpoint(graph, { kind: 'map', label: 'Gare de Colobane' })).toBeNull()
    expect(resolveCandidateEndpoint(graph, { kind: 'documentary', stopId: 'stale-id', label: 'Gare de Colobane' })).toBeNull()
  })
  it('allows legacy name-only endpoints only when no stable ID was supplied', () => {
    expect(resolveDocumentaryStopId(graph, { label: 'Gare de Colobane' })).toEqual({ name: 'Gare de Colobane' })
    expect(resolveDocumentaryStopId(graph, { label: 'Ma position' })).toBeNull()
  })
})

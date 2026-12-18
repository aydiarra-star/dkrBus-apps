import { describe, expect, it } from 'vitest'
import type { RemoteMobilityGraph } from './mobilityKnowledge'
import { appendValidatedAftuCandidateSheets } from './validatedAftuCandidateGraph'
import { planCandidateBusJourneys } from '../routing/candidateBusTopology'
import { buildDocumentaryStopOptions } from '../routing/documentaryStops'

function emptyGraph(): RemoteMobilityGraph {
  return {
    generated_at: '2026-12-18T00:00:00Z',
    graph_only: true,
    networks: [],
    lines: [],
    directions: [],
    ordered_line_stops: [],
    reference_stops: [],
    stop_network_memberships: [],
    service_patterns: [],
    transfers: [],
    data_assertions: [],
    mobility_sources: [],
  }
}

describe('validated AFTU candidate graph', () => {
  it('exposes the user-validated SAHM to COMICO sequence as a one-way coordinate-free candidate', () => {
    const graph = appendValidatedAftuCandidateSheets(emptyGraph())
    const network = graph.networks.find(item => item.code === 'aftu')
    const line = graph.lines.find(item => item.network_id === network?.id && item.code === '58')
    expect(network?.name).toBe('AFTU / TATA')
    expect(line?.status).toBe('candidate')
    expect(line?.public_name).toBe('AFTU 58')

    const direction = graph.directions.find(item => item.line_id === line?.id
      && item.direction_code === 'SAHM / Gueule Tapée → COMICO Yeumbeul / Terminus 43')
    expect(direction).toMatchObject({
      status: 'candidate',
      direction_method: 'source_documented',
      origin_label: 'SAHM / Gueule Tapée',
      destination_label: 'COMICO Yeumbeul / Terminus 43',
    })
    expect(direction?.direction_notes).toContain('géolocalisation')
    const calls = graph.ordered_line_stops.filter(item => item.direction_id === direction?.id)
      .sort((a, b) => a.stop_sequence - b.stop_sequence)
    expect(calls).toHaveLength(49)
    expect(calls.map(item => item.stop_sequence)).toEqual(Array.from({ length: 49 }, (_, index) => index + 1))

    const first = graph.reference_stops.find(stop => stop.id === calls[0].stop_id)
    const last = graph.reference_stops.find(stop => stop.id === calls.at(-1)?.stop_id)
    expect(first?.canonical_name).toBe('Sham Terminus 38 45 58')
    expect(last?.canonical_name).toBe('Terminus 43 Yeumbeul Nord')
    expect(graph.stop_network_memberships.filter(item => calls.some(call => call.stop_id === item.stop_id)))
      .toHaveLength(49)
    expect(graph.stop_network_memberships.filter(item => calls.some(call => call.stop_id === item.stop_id))
      .every(item => item.has_geolocation === false && item.physical_interchange_verified === false)).toBe(true)
    const endpointOptions = buildDocumentaryStopOptions(graph)
    expect(endpointOptions.find(option => option.stopId === calls[0].stop_id)?.hint).toContain('rang 1')

    const forward = planCandidateBusJourneys(graph, { stopId: calls[0].stop_id }, { stopId: calls.at(-1)!.stop_id }, { networkCodes: ['aftu'] })
    expect(forward.status).toBe('candidate')
    expect(forward.journeys[0].lineChanges).toBe(0)
    expect(forward.journeys[0].departureAt).toBeNull()
    expect(forward.journeys[0].totalSeconds).toBeNull()
    const ride = forward.journeys[0].legs.find(leg => leg.kind === 'ride')
    expect(ride?.kind).toBe('ride')
    if (ride?.kind === 'ride') {
      expect(ride.directionCode).toBe('SAHM / Gueule Tapée → COMICO Yeumbeul / Terminus 43')
      expect(ride.directionStatus).toBe('candidate')
      expect(ride.servicePatterns).toEqual([expect.objectContaining({
        headwayMinMinutes: 9,
        headwayMaxMinutes: 9,
        status: 'candidate',
      })])
    }

    const reverse = planCandidateBusJourneys(graph, { stopId: calls.at(-1)!.stop_id }, { stopId: calls[0].stop_id }, { networkCodes: ['aftu'] })
    expect(reverse.status).toBe('unavailable')
  })

  it('is idempotent and preserves the source graph arrays', () => {
    const source = emptyGraph()
    const once = appendValidatedAftuCandidateSheets(source)
    const twice = appendValidatedAftuCandidateSheets(once)
    expect(source.lines).toHaveLength(0)
    expect(once.lines).toHaveLength(twice.lines.length)
    expect(once.directions).toHaveLength(twice.directions.length)
    expect(once.reference_stops).toHaveLength(twice.reference_stops.length)
    expect(once.ordered_line_stops).toHaveLength(twice.ordered_line_stops.length)
    expect(once.service_patterns).toHaveLength(twice.service_patterns.length)
  })
})

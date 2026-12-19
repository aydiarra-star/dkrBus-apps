import { describe, expect, it } from 'vitest'
import { refreshSupabaseGraph } from './supabaseGraph'

type NetworkCode = 'ddd' | 'aftu' | 'tata' | 'ter' | 'brt'

function graphFor(network: NetworkCode, directionMethod = 'source_documented', generatedAt = new Date().toISOString()) {
  const networkId = `${network}-network`
  const lineId = `${network}-line`
  const directionId = `${network}-direction`
  const sourceId = `${network}-source`
  const returnDirection = directionMethod === 'reverse_derived'
  return {
    generated_at: generatedAt,
    graph_only: true as const,
    networks: [{ id: networkId, code: network }],
    lines: [{ id: lineId, network_id: networkId, code: 'TEST', status: 'candidate', source_id: sourceId }],
    directions: [{
      id: directionId,
      line_id: lineId,
      direction_code: returnDirection ? 'return' : 'outbound',
      status: 'candidate',
      direction_method: directionMethod,
      origin_label: 'Origin',
      destination_label: 'Destination',
      direction_notes: 'Direction candidate',
    }],
    ordered_line_stops: [
      { id: `${directionId}-1`, direction_id: directionId, stop_id: `${network}-stop-1`, stop_sequence: 1, stop: { id: `${network}-stop-1`, canonical_name: 'Origin' } },
      { id: `${directionId}-2`, direction_id: directionId, stop_id: `${network}-stop-2`, stop_sequence: 2, stop: { id: `${network}-stop-2`, canonical_name: 'Destination' } },
    ],
    reference_stops: [
      { id: `${network}-stop-1`, canonical_name: 'Origin' },
      { id: `${network}-stop-2`, canonical_name: 'Destination' },
    ],
    stop_network_memberships: [],
    service_patterns: [],
    transfers: [],
    data_assertions: [],
    mobility_sources: [{ id: sourceId, name: 'Official source', url: 'https://example.org/source' }],
  }
}

function fetcherFor(
  build: (network: NetworkCode) => unknown | Error,
): typeof fetch {
  return (async (input: RequestInfo | URL) => {
    const url = new URL(input.toString())
    const network = url.searchParams.get('network') as NetworkCode
    const payload = build(network)
    if (payload instanceof Error) throw payload
    return new Response(JSON.stringify(payload), { status: 200, headers: { 'content-type': 'application/json' } })
  }) as typeof fetch
}

const config = { endpoint: 'https://example.org/mobility-graph', publishableKey: 'public-test-key' }

async function expectInvalidGraph(mutator: (payload: Record<string, unknown>) => void) {
  const result = await refreshSupabaseGraph(config, fetcherFor((network) => {
    const payload = graphFor(network) as unknown as Record<string, unknown>
    mutator(payload)
    return payload
  }))
  expect(result.ok).toBe(false)
  expect(result.graph).toBeUndefined()
}

describe('remote mobility graph validation', () => {
  it('keeps available network stops when one network refresh fails', async () => {
    const result = await refreshSupabaseGraph(
      config,
      fetcherFor((network) => network === 'ddd' ? graphFor(network) : new Error('network unavailable')),
    )

    expect(result.ok).toBe(true)
    expect(result.complete).toBe(false)
    expect(result.unavailableNetworks).toEqual(['aftu', 'tata', 'ter', 'brt'])
    expect(result.networks).toBe(1)
    expect(result.graph?.networks.map((item) => item.code)).toEqual(['ddd'])
  })

  it('rejects a valid graph returned for the wrong requested network', async () => {
    const result = await refreshSupabaseGraph(
      config,
      fetcherFor((network) => graphFor(network === 'aftu' ? 'ddd' : network)),
    )

    expect(result.ok).toBe(true)
    expect(result.complete).toBe(false)
    expect(result.unavailableNetworks).toEqual(['aftu'])
    expect(result.networks).toBe(4)
  })

  it('rejects payloads missing a collection consumed by the merge', async () => {
    const result = await refreshSupabaseGraph(config, fetcherFor((network) => {
      const payload = graphFor(network) as Record<string, unknown>
      delete payload.networks
      return payload
    }))

    expect(result.ok).toBe(false)
    expect(result.graph).toBeUndefined()
  })

  it('retains a return-only direction as an unverified candidate', async () => {
    const result = await refreshSupabaseGraph(
      config,
      fetcherFor((network) => graphFor(network, 'reverse_derived')),
    )

    expect(result.ok).toBe(true)
    expect(result.candidateLines).toHaveLength(3)
    expect(result.candidateLines?.every((line) => line.waypoints.length === 0)).toBe(true)
    expect(result.candidateLines?.every((line) => line.note?.includes('Retour'))).toBe(true)
  })

  it('accepts a candidate only when its outbound direction is explicitly source-documented', async () => {
    const result = await refreshSupabaseGraph(
      config,
      fetcherFor((network) => graphFor(network, 'source_documented')),
    )

    expect(result.ok).toBe(true)
    expect(result.candidateLines).toHaveLength(3)
    expect(result.candidateLines?.every((line) => line.origin === 'Origin' && line.destination === 'Destination')).toBe(true)
  })

  it('uses the oldest network snapshot timestamp for merged graph freshness', async () => {
    const now = Date.now()
    const timestamps: Record<NetworkCode, string> = {
      ddd: new Date(now - 6 * 60 * 60 * 1000).toISOString(),
      aftu: new Date(now - 2 * 60 * 60 * 1000).toISOString(),
      tata: new Date(now - 30 * 60 * 1000).toISOString(),
      ter: new Date(now - 60 * 60 * 1000).toISOString(),
      brt: new Date(now - 15 * 60 * 1000).toISOString(),
    }
    const result = await refreshSupabaseGraph(
      config,
      fetcherFor((network) => graphFor(network, 'source_documented', timestamps[network])),
    )

    expect(result.ok).toBe(true)
    expect(result.graph?.generated_at).toBe(timestamps.ddd)
  })

  it('rejects a stale generated snapshot even when the request itself succeeds', async () => {
    const stale = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString()
    const result = await refreshSupabaseGraph(
      config,
      fetcherFor((network) => graphFor(network, 'source_documented', stale)),
    )

    expect(result.ok).toBe(false)
    expect(result.graph).toBeUndefined()
  })

  it('accepts network-qualified line codes emitted by the public knowledge endpoint', async () => {
    const result = await refreshSupabaseGraph(config, fetcherFor((network) => {
      const payload = graphFor(network) as unknown as Record<string, unknown>
      payload.stop_network_memberships = [{
        stop_id: `${network}-stop-1`,
        canonical_name: 'Origin',
        network_codes: [network],
        line_codes: [`${network.toUpperCase()} TEST`],
        direction_codes: ['outbound'],
        has_geolocation: false,
        interchange_status: 'single_network_reference',
        physical_interchange_verified: false,
      }]
      return payload
    }))
    expect(result.ok).toBe(true)
    expect(result.networks).toBe(5)
  })

  it('rejects lines that reference a network absent from the snapshot', async () => {
    await expectInvalidGraph((payload) => {
      const lines = payload.lines as Array<Record<string, unknown>>
      lines[0].network_id = 'missing-network'
    })
  })

  it('rejects directions that reference an absent line', async () => {
    await expectInvalidGraph((payload) => {
      const directions = payload.directions as Array<Record<string, unknown>>
      directions[0].line_id = 'missing-line'
    })
  })

  it('quarantines unresolved stop identities but rejects non-integer ranks', async () => {
    const result = await refreshSupabaseGraph(config, fetcherFor((network) => {
      const payload = graphFor(network) as Record<string, unknown>
      if (network === 'ddd') {
        const stops = payload.ordered_line_stops as Array<Record<string, unknown>>
        stops[0].stop_id = 'unknown-stop'
      }
      return payload
    }))
    expect(result.ok).toBe(true)
    expect(result.graph).toBeDefined()
    expect(result.candidateLines?.some((line) => line.network === 'ddd' && line.waypoints.length === 0)).toBe(true)

    await expectInvalidGraph((payload) => {
      const stops = payload.ordered_line_stops as Array<Record<string, unknown>>
      stops[0].stop_sequence = 1.5
    })
  })

  it('rejects duplicate identifiers but quarantines duplicate direction ranks', async () => {
    await expectInvalidGraph((payload) => {
      const lines = payload.lines as Array<Record<string, unknown>>
      lines.push({ ...lines[0] })
    })
    const result = await refreshSupabaseGraph(config, fetcherFor((network) => {
      const payload = graphFor(network) as Record<string, unknown>
      if (network === 'ddd') {
        const stops = payload.ordered_line_stops as Array<Record<string, unknown>>
        stops[1].stop_sequence = stops[0].stop_sequence
      }
      return payload
    }))
    expect(result.ok).toBe(true)
    expect(result.graph).toBeDefined()
    expect(result.candidateLines?.some((line) => line.network === 'ddd' && line.waypoints.length === 0)).toBe(true)
  })

  it('rejects service patterns and transfers with orphaned references', async () => {
    await expectInvalidGraph((payload) => {
      const patterns = payload.service_patterns as Array<Record<string, unknown>>
      patterns.push({ id: 'pattern', direction_id: 'missing-direction', pattern_type: 'weekday', status: 'candidate' })
    })
    await expectInvalidGraph((payload) => {
      const transfers = payload.transfers as Array<Record<string, unknown>>
      transfers.push({ id: 'transfer', from_stop_id: 'ddd-stop-1', to_stop_id: 'missing-stop', status: 'candidate' })
    })
  })

  it('rejects orphaned stop memberships and source references', async () => {
    await expectInvalidGraph((payload) => {
      const memberships = payload.stop_network_memberships as Array<Record<string, unknown>>
      memberships.push({ stop_id: 'missing-stop', network_codes: [], line_codes: [], direction_codes: [] })
    })
    await expectInvalidGraph((payload) => {
      const lines = payload.lines as Array<Record<string, unknown>>
      lines[0].source_id = 'missing-source'
    })
  })

  it('keeps the snapshot but quarantines a mismatched nested stop identity', async () => {
    const result = await refreshSupabaseGraph(config, fetcherFor((network) => {
      const payload = graphFor(network) as Record<string, unknown>
      if (network === 'ddd') {
        const stops = payload.ordered_line_stops as Array<Record<string, unknown>>
        stops[0].stop = { id: 'different-stop', canonical_name: 'Origin' }
      }
      return payload
    }))

    expect(result.ok).toBe(true)
    expect(result.graph).toBeDefined()
    expect(result.networks).toBe(5)
    expect(result.candidateLines?.some((line) => line.network === 'ddd' && line.waypoints.length === 0)).toBe(true)
    expect(result.candidateLines?.some((line) => line.network === 'aftu')).toBe(true)
    expect(result.candidateLines?.some((line) => line.network === 'tata')).toBe(true)
  })


  it('rejects conflicting duplicate records shared by network snapshots', async () => {
    const result = await refreshSupabaseGraph(config, fetcherFor((network) => {
      const payload = graphFor(network) as Record<string, unknown>
      if (network === 'aftu') {
        const sources = payload.mobility_sources as Array<Record<string, unknown>>
        sources[0].id = 'ddd-source'
        sources[0].name = 'Conflicting source identity'
        const lines = payload.lines as Array<Record<string, unknown>>
        lines[0].source_id = 'ddd-source'
      }
      return payload
    }))

    expect(result.ok).toBe(false)
    expect(result.networks).toBe(5)
    expect(result.graph).toBeUndefined()
  })


  it('rejects merged stop memberships that reference unknown network codes', async () => {
    const result = await refreshSupabaseGraph(config, fetcherFor((network) => {
      const payload = graphFor(network) as Record<string, unknown>
      if (network === 'ddd') {
        payload.stop_network_memberships = [{
          stop_id: 'ddd-stop-1',
          canonical_name: 'Origin',
          network_codes: ['unknown-network'],
          line_codes: ['TEST'],
          direction_codes: ['outbound'],
          has_geolocation: false,
          interchange_status: 'shared_name_reference_only',
          physical_interchange_verified: false,
        }]
      }
      return payload
    }))

    expect(result.ok).toBe(true)
    expect(result.complete).toBe(false)
    expect(result.unavailableNetworks).toContain('ddd')
    expect(result.graph?.networks.some((item) => item.code === 'ddd')).toBe(false)
  })

  it('rejects merged stop memberships whose canonical name conflicts with the reference stop', async () => {
    const result = await refreshSupabaseGraph(config, fetcherFor((network) => {
      const payload = graphFor(network) as Record<string, unknown>
      if (network === 'ddd') {
        payload.stop_network_memberships = [{
          stop_id: 'ddd-stop-1',
          canonical_name: 'Unrelated place',
          network_codes: ['ddd'],
          line_codes: ['TEST'],
          direction_codes: ['outbound'],
          has_geolocation: false,
          interchange_status: 'single_network_reference',
          physical_interchange_verified: false,
        }]
      }
      return payload
    }))

    expect(result.ok).toBe(true)
    expect(result.complete).toBe(false)
    expect(result.unavailableNetworks).toContain('ddd')
    expect(result.graph?.networks.some((item) => item.code === 'ddd')).toBe(false)
  })


  it('rejects a shared stop membership whose source snapshot has a conflicting canonical name', async () => {
    const result = await refreshSupabaseGraph(config, fetcherFor((network) => {
      const payload = graphFor(network) as Record<string, unknown>
      if (network === 'ddd' || network === 'aftu') {
        payload.stop_network_memberships = [{
          stop_id: 'ddd-stop-1',
          canonical_name: network === 'aftu' ? 'Contradictory name' : 'Origin',
          network_codes: [network],
          line_codes: ['TEST'],
          direction_codes: ['outbound'],
          has_geolocation: false,
          interchange_status: 'single_network_reference',
          physical_interchange_verified: false,
        }]
      }
      if (network === 'aftu') {
        const referenceStops = payload.reference_stops as Array<Record<string, unknown>>
        referenceStops[0].id = 'ddd-stop-1'
        const orderedStops = payload.ordered_line_stops as Array<Record<string, unknown>>
        orderedStops[0].stop_id = 'ddd-stop-1'
        orderedStops[0].stop = { id: 'ddd-stop-1', canonical_name: 'Origin' }
      }
      return payload
    }))

    expect(result.ok).toBe(false)
    expect(result.graph).toBeUndefined()
  })

  it('merges shared stop memberships without certifying a physical interchange', async () => {
    const result = await refreshSupabaseGraph(config, fetcherFor((network) => {
      const payload = graphFor(network) as Record<string, unknown>
      if (network === 'ddd' || network === 'aftu') {
        const memberships = [{
          stop_id: 'ddd-stop-1',
          canonical_name: 'Origin',
          network_codes: [network],
          line_codes: ['TEST'],
          direction_codes: ['outbound'],
          has_geolocation: false,
          interchange_status: 'single_network_reference',
          physical_interchange_verified: true,
        }]
        payload.stop_network_memberships = memberships
      }
      if (network === 'aftu') {
        const referenceStops = payload.reference_stops as Array<Record<string, unknown>>
        referenceStops[0].id = 'ddd-stop-1'
        const orderedStops = payload.ordered_line_stops as Array<Record<string, unknown>>
        orderedStops[0].stop_id = 'ddd-stop-1'
        orderedStops[0].stop = { id: 'ddd-stop-1', canonical_name: 'Origin' }
      }
      return payload
    }))

    expect(result.ok).toBe(true)
    const membership = result.graph?.stop_network_memberships.find((item) => item.stop_id === 'ddd-stop-1')
    expect(membership?.network_codes).toEqual(['aftu', 'ddd'])
    expect(membership?.physical_interchange_verified).toBe(false)
  })

})

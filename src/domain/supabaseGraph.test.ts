import { describe, expect, it } from 'vitest'
import { refreshSupabaseGraph } from './supabaseGraph'

type NetworkCode = 'ddd' | 'aftu' | 'tata'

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

describe('remote mobility graph validation', () => {
  it('refuses a partial refresh instead of replacing the complete cache', async () => {
    const result = await refreshSupabaseGraph(
      config,
      fetcherFor((network) => network === 'ddd' ? graphFor(network) : new Error('network unavailable')),
    )

    expect(result.ok).toBe(false)
    expect(result.networks).toBe(1)
    expect(result.graph).toBeUndefined()
  })

  it('rejects a valid graph returned for the wrong requested network', async () => {
    const result = await refreshSupabaseGraph(
      config,
      fetcherFor((network) => graphFor(network === 'aftu' ? 'ddd' : network)),
    )

    expect(result.ok).toBe(false)
    expect(result.networks).toBe(2)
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

  it('does not promote a return-only direction as an outbound candidate', async () => {
    const result = await refreshSupabaseGraph(
      config,
      fetcherFor((network) => graphFor(network, 'reverse_derived')),
    )

    expect(result.ok).toBe(true)
    expect(result.candidateLines).toEqual([])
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
})

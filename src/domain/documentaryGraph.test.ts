import { afterEach, describe, expect, it } from 'vitest'
import { answerMobilityKnowledge, setRemoteCandidateLines, setRemoteMobilityGraph, type BusLine, type RemoteMobilityGraph } from './mobilityKnowledge'
import { documentaryDirections } from './documentaryGraph'
import { refreshSupabaseGraph } from './supabaseGraph'

afterEach(() => {
  setRemoteMobilityGraph(null)
  setRemoteCandidateLines([])
})

function graphFor(network: 'ddd' | 'aftu' | 'tata' | 'ter' | 'brt' = 'ddd', method = 'source_documented'): RemoteMobilityGraph {
  const networkId = `${network}-network`
  const lineId = `${network}-line`
  const directionId = `${network}-outbound`
  const sourceId = `${network}-source`
  return {
    generated_at: new Date().toISOString(),
    graph_only: true,
    networks: [{ id: networkId, code: network }],
    lines: [{ id: lineId, network_id: networkId, code: '999', status: 'candidate', source_id: sourceId }],
    directions: [{
      id: directionId,
      line_id: lineId,
      direction_code: 'outbound',
      status: 'candidate',
      direction_method: method,
      origin_label: 'Dakar',
      destination_label: 'Rufisque',
    }],
    ordered_line_stops: [
      { id: `${network}-call-1`, direction_id: directionId, stop_id: `${network}-stop-1`, stop_sequence: 1, stop: { id: `${network}-stop-1`, canonical_name: 'Dakar' } },
      { id: `${network}-call-2`, direction_id: directionId, stop_id: `${network}-stop-2`, stop_sequence: 2, stop: { id: `${network}-stop-2`, canonical_name: 'Colobane' } },
      { id: `${network}-call-3`, direction_id: directionId, stop_id: `${network}-stop-3`, stop_sequence: 3, stop: { id: `${network}-stop-3`, canonical_name: 'Rufisque' } },
    ],
    reference_stops: [
      { id: `${network}-stop-1`, canonical_name: 'Dakar' },
      { id: `${network}-stop-2`, canonical_name: 'Colobane' },
      { id: `${network}-stop-3`, canonical_name: 'Rufisque' },
    ],
    stop_network_memberships: [],
    service_patterns: [],
    transfers: [],
    data_assertions: [],
    mobility_sources: [{ id: sourceId, name: 'Source documentaire', url: 'https://example.org/source' }],
  } as RemoteMobilityGraph
}

describe('documentary direction sequence gate', () => {
  it('admits only a complete contiguous source-documented direction', () => {
    const graph = graphFor()
    expect(documentaryDirections(graph, 'ddd-line')[0]).toMatchObject({
      valid: true,
      isReturn: false,
      stops: ['Dakar', 'Colobane', 'Rufisque'],
      stopIds: ['ddd-stop-1', 'ddd-stop-2', 'ddd-stop-3'],
    })
  })

  it('rejects reverse-derived directions even when their status says verified', () => {
    const graph = graphFor('ddd', 'reverse_derived')
    graph.directions[0].status = 'verified'
    expect(documentaryDirections(graph, 'ddd-line')[0]).toMatchObject({
      valid: false,
      stops: ['Dakar', 'Colobane', 'Rufisque'],
      stopIds: ['ddd-stop-1', 'ddd-stop-2', 'ddd-stop-3'],
    })
  })

  it('rejects a rank gap instead of joining the stops around it', () => {
    const graph = graphFor()
    graph.ordered_line_stops[1].stop_sequence = 4
    expect(documentaryDirections(graph, 'ddd-line')[0]).toMatchObject({ valid: false, stops: ['Dakar', 'Rufisque', 'Colobane'], segments: [{ stops: ['Dakar'], stopIds: ['ddd-stop-1'], firstSequence: 1, lastSequence: 1 }, { stops: ['Rufisque', 'Colobane'], stopIds: ['ddd-stop-3', 'ddd-stop-2'], firstSequence: 3, lastSequence: 4 }], issues: ['sequence_gap'] })
  })

  it('rejects a missing stop name and a mismatched nested stop identity', () => {
    const missing = graphFor()
    missing.ordered_line_stops[1].stop = null
    missing.reference_stops = missing.reference_stops.filter((stop) => stop.id !== 'ddd-stop-2')
    expect(documentaryDirections(missing, 'ddd-line')[0]).toMatchObject({ valid: false, stops: ['Dakar', 'Rufisque'], segments: [{ stops: ['Dakar'], stopIds: ['ddd-stop-1'], firstSequence: 1, lastSequence: 1 }, { stops: ['Rufisque'], stopIds: ['ddd-stop-3'], firstSequence: 3, lastSequence: 3 }], issues: ['unknown_stop_reference', 'missing_stop_label'] })

    const mismatched = graphFor()
    mismatched.ordered_line_stops[1].stop!.id = 'another-stop'
    expect(documentaryDirections(mismatched, 'ddd-line')[0]).toMatchObject({ valid: false, stops: ['Dakar', 'Colobane', 'Rufisque'], segments: [{ stops: ['Dakar', 'Colobane', 'Rufisque'], stopIds: ['ddd-stop-1', 'ddd-stop-2', 'ddd-stop-3'], firstSequence: 1, lastSequence: 3 }], issues: ['nested_stop_identity_mismatch'] })
  })

  it('keeps a candidate line discoverable when its sequence is incomplete', async () => {
    const payloads = (['ddd', 'aftu', 'tata', 'ter', 'brt'] as const).map((network) => graphFor(network))
    payloads[0].ordered_line_stops[1].stop_sequence = 5
    const fetcher = (async (input: RequestInfo | URL) => {
      const network = new URL(input.toString()).searchParams.get('network')
      const payload = payloads.find((item) => item.networks[0].code === network)!
      return Response.json(payload)
    }) as typeof fetch

    const result = await refreshSupabaseGraph(
      { endpoint: 'https://example.org/graph', publishableKey: 'test-key' },
      fetcher,
    )
    expect(result.ok).toBe(true)
    expect(result.candidateLines).toHaveLength(3)
    expect(result.candidateLines?.some((line) => line.network === 'ddd' && line.waypoints.length === 0 && line.note?.includes('sequence_gap'))).toBe(true)
  })

  it('retains competing outbound claims as separate candidate variants', async () => {
    const payloads = (['ddd', 'aftu', 'tata', 'ter', 'brt'] as const).map((network) => graphFor(network))
    payloads[0].directions.push({
      ...payloads[0].directions[0],
      id: 'ddd-second-outbound',
    })
    payloads[0].ordered_line_stops.push(...payloads[0].ordered_line_stops.map((row, index) => ({
      ...row,
      id: `second-${row.id}`,
      direction_id: 'ddd-second-outbound',
      stop_sequence: index === 1 ? 5 : row.stop_sequence,
    })))
    const fetcher = (async (input: RequestInfo | URL) => {
      const network = new URL(input.toString()).searchParams.get('network')
      return Response.json(payloads.find((item) => item.networks[0].code === network)!)
    }) as typeof fetch

    const result = await refreshSupabaseGraph(
      { endpoint: 'https://example.org/graph', publishableKey: 'test-key' },
      fetcher,
    )
    expect(result.ok).toBe(true)
    expect(result.candidateLines).toHaveLength(4)
    expect(result.candidateLines?.filter((line) => line.network === 'ddd')).toHaveLength(2)
  })
  it('isolates duplicate stop ranks instead of choosing an arbitrary order', () => {
    const graph = graphFor()
    graph.reference_stops.push({ id: 'ddd-stop-extra', canonical_name: 'Gueule Tapée' })
    graph.ordered_line_stops.push({
      id: 'ddd-call-duplicate-rank',
      direction_id: 'ddd-outbound',
      stop_id: 'ddd-stop-extra',
      stop_sequence: 2,
      stop: { id: 'ddd-stop-extra', canonical_name: 'Gueule Tapée' },
    })
    expect(documentaryDirections(graph, 'ddd-line')[0]).toMatchObject({
      valid: false,
      issues: ['duplicate_sequence'],
      segments: [{ stops: ['Dakar'], stopIds: ['ddd-stop-1'], firstSequence: 1, lastSequence: 1 }, { stops: ['Colobane'], stopIds: ['ddd-stop-2'], firstSequence: 2, lastSequence: 2 }, { stops: ['Gueule Tapée'], stopIds: ['ddd-stop-extra'], firstSequence: 2, lastSequence: 2 }, { stops: ['Rufisque'], stopIds: ['ddd-stop-3'], firstSequence: 3, lastSequence: 3 }],
    })
  })

  it('keeps an orphan stop reference as a named but unverified candidate', async () => {
    const payloads = (['ddd', 'aftu', 'tata', 'ter', 'brt'] as const).map((network) => graphFor(network))
    payloads[0].reference_stops = payloads[0].reference_stops.filter((stop) => stop.id !== 'ddd-stop-2')
    const fetcher = (async (input: RequestInfo | URL) => {
      const network = new URL(input.toString()).searchParams.get('network')
      return Response.json(payloads.find((item) => item.networks[0].code === network)!)
    }) as typeof fetch
    const result = await refreshSupabaseGraph(
      { endpoint: 'https://example.org/graph', publishableKey: 'test-key' },
      fetcher,
    )
    const ddd = result.candidateLines?.find((line) => line.network === 'ddd')
    expect(result.ok).toBe(true)
    expect(ddd?.waypoints).toEqual([])
    expect(ddd?.note).toContain('unknown_stop_reference')
  })

  it('keeps a snapshot with an unnamed reference stop and preserves the surrounding fragments', async () => {
    const payloads = (['ddd', 'aftu', 'tata', 'ter', 'brt'] as const).map((network) => graphFor(network))
    payloads[0].ordered_line_stops[1].stop = null
    payloads[0].reference_stops[1].canonical_name = ''
    payloads[0].stop_network_memberships.push({
      stop_id: 'ddd-stop-2', canonical_name: 'Colobane', network_codes: ['ddd'], line_codes: ['999'], direction_codes: ['outbound'],
      has_geolocation: false, interchange_status: 'single_network_reference', physical_interchange_verified: false,
    })
    const fetcher = (async (input: RequestInfo | URL) => {
      const network = new URL(input.toString()).searchParams.get('network')
      return Response.json(payloads.find((item) => item.networks[0].code === network)!)
    }) as typeof fetch

    const result = await refreshSupabaseGraph(
      { endpoint: 'https://example.org/graph', publishableKey: 'test-key' },
      fetcher,
    )
    const ddd = result.candidateLines?.find((line) => line.network === 'ddd')
    expect(result.ok).toBe(true)
    expect(ddd).toBeDefined()
    expect(ddd?.waypoints).toEqual([])
    expect(ddd?.note).toContain('missing_stop_label')
  })

  it('keeps a snapshot when one nested stop identity is inconsistent', async () => {
    const payloads = (['ddd', 'aftu', 'tata', 'ter', 'brt'] as const).map((network) => graphFor(network))
    payloads[0].ordered_line_stops[1].stop!.id = 'wrong-nested-id'
    const fetcher = (async (input: RequestInfo | URL) => {
      const network = new URL(input.toString()).searchParams.get('network')
      return Response.json(payloads.find((item) => item.networks[0].code === network)!)
    }) as typeof fetch

    const result = await refreshSupabaseGraph(
      { endpoint: 'https://example.org/graph', publishableKey: 'test-key' },
      fetcher,
    )
    expect(result.ok).toBe(true)
    expect(result.networks).toBe(5)
    expect(result.candidateLines?.some((line) => line.network === 'ddd' && line.waypoints.length === 0)).toBe(true)
  })

  it('resolves candidate transfer labels by canonical stop IDs, not mismatched nested labels', () => {
    const candidate = {
      network: 'ddd',
      code: '999',
      origin: 'Dakar',
      destination: 'Rufisque',
      waypoints: [],
      sourceUrl: 'https://example.org/source',
      detailSourceUrl: 'https://example.org/source',
      consultedAt: '',
      publishedAt: null,
      note: 'Fiche candidate de test.',
    } as BusLine
    const graph = graphFor()
    graph.transfers.push({
      id: 'candidate-transfer',
      from_stop_id: 'ddd-stop-1',
      to_stop_id: 'ddd-stop-3',
      walking_distance_m: 250,
      status: 'candidate',
      from_stop: { id: 'wrong-id', canonical_name: 'Nom imbriqué erroné' },
      to_stop: { id: 'ddd-stop-3', canonical_name: 'Nom imbriqué destination' },
    })
    setRemoteCandidateLines([candidate])
    setRemoteMobilityGraph(graph)
    const reply = answerMobilityKnowledge('correspondance DDD 999')?.text ?? ''
    expect(reply).toContain('Dakar ↔ Rufisque')
    expect(reply).not.toContain('Nom imbriqué erroné')
  })

  it('retains reverse-derived direction claims as candidates, never as validated waypoints', async () => {
    const payloads = (['ddd', 'aftu', 'tata', 'ter', 'brt'] as const).map((network) => graphFor(network))
    payloads[0].directions[0].direction_code = 'return_reverse_candidate'
    payloads[0].directions[0].direction_method = 'reverse_derived'
    const fetcher = (async (input: RequestInfo | URL) => {
      const network = new URL(input.toString()).searchParams.get('network')
      return Response.json(payloads.find((item) => item.networks[0].code === network)!)
    }) as typeof fetch

    const result = await refreshSupabaseGraph(
      { endpoint: 'https://example.org/graph', publishableKey: 'test-key' },
      fetcher,
    )
    const reverse = result.candidateLines?.find((line) => line.network === 'ddd')
    expect(result.ok).toBe(true)
    expect(reverse).toBeDefined()
    expect(reverse?.waypoints).toEqual([])
    expect(reverse?.note).toContain('reverse_derived')
    expect(reverse?.note).toContain('sens dérivé')
  })

  it('keeps partial stop fragments and independent frequency candidates visible', () => {
    const candidate = {
      network: 'ddd',
      code: '999',
      origin: 'Dakar',
      destination: 'Rufisque',
      waypoints: [],
      sourceUrl: 'https://example.org/source',
      detailSourceUrl: 'https://example.org/source',
      consultedAt: '',
      publishedAt: null,
      note: 'Fiche candidate de test.',
    } as BusLine
    const complete = graphFor()
    complete.service_patterns.push({
      id: 'pattern-ddd',
      direction_id: 'ddd-outbound',
      pattern_type: 'estimated_frequency',
      headway_min_minutes: 7,
      headway_max_minutes: 10,
      status: 'candidate',
    })
    complete.service_patterns.push({
      id: 'rejected-pattern-ddd',
      direction_id: 'ddd-outbound',
      pattern_type: 'estimated_frequency',
      headway_min_minutes: 1,
      headway_max_minutes: 1,
      status: 'rejected',
    })
    complete.transfers.push(
      { id: 'rejected-transfer', from_stop_id: 'ddd-stop-1', to_stop_id: 'ddd-stop-2', walking_distance_m: 1, status: 'rejected', label: 'Transfert rejeté' },
      { id: 'candidate-transfer', from_stop_id: 'ddd-stop-1', to_stop_id: 'ddd-stop-2', walking_distance_m: 250, status: 'candidate', label: '   ' },
    )
    setRemoteCandidateLines([candidate])
    setRemoteMobilityGraph(complete)

    expect(answerMobilityKnowledge('arrêts DDD 999')?.text).toContain('Dakar → Colobane → Rufisque')
    expect(answerMobilityKnowledge('fréquence DDD 999')?.text).toContain('7–10 min')
    const frequencyReply = answerMobilityKnowledge('fréquence DDD 999')?.text ?? ''
    expect(frequencyReply).not.toContain('1–1 min')
    const transferReply = answerMobilityKnowledge('correspondance DDD 999')?.text ?? ''
    expect(transferReply).toContain('Dakar ↔ Colobane')
    expect(transferReply).not.toContain('Transfert rejeté')
    expect(transferReply).toContain('indication du graphe ; marche non validée')

    const incomplete = graphFor()
    incomplete.ordered_line_stops[1].stop_sequence = 4
    incomplete.directions.push({
      ...incomplete.directions[0],
      id: 'ddd-empty-return',
      direction_code: 'return',
      direction_method: 'source_documented',
    })
    incomplete.service_patterns.push({
      id: 'pattern-ddd',
      direction_id: 'ddd-outbound',
      pattern_type: 'estimated_frequency',
      headway_min_minutes: 7,
      headway_max_minutes: 10,
      status: 'candidate',
    })
    setRemoteMobilityGraph(incomplete)
    expect(answerMobilityKnowledge('arrêts DDD 999')?.text).toContain('candidat incomplet')
    expect(answerMobilityKnowledge('arrêts DDD 999')?.text).toContain('Dakar … Rufisque → Colobane')
    expect(answerMobilityKnowledge('arrêts DDD 999')?.text).toContain('Une revendication de sens retour existe')
    expect(answerMobilityKnowledge('fréquence DDD 999')?.text).toContain('7–10 min')

    const derivedReturn = graphFor('ddd', 'reverse_derived')
    derivedReturn.directions[0].direction_code = 'return_reverse_candidate'
    setRemoteMobilityGraph(derivedReturn)
    const returnReply = answerMobilityKnowledge('arrêts retour DDD 999')?.text ?? ''
    expect(returnReply).toContain('Retour (candidat partiel — sens inverse candidat, non certifié)')
    expect(returnReply).toContain('Dakar → Colobane → Rufisque')
    expect(returnReply).not.toContain('Retour (validé)')
  })

})

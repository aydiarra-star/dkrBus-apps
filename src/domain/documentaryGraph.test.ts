import { afterEach, describe, expect, it } from 'vitest'
import { answerMobilityKnowledge, setRemoteCandidateLines, setRemoteMobilityGraph, type BusLine, type RemoteMobilityGraph } from './mobilityKnowledge'
import { documentaryDirections } from './documentaryGraph'
import { refreshSupabaseGraph } from './supabaseGraph'
import { hasValidMobilityGraphRelations } from './mobilityGraphIntegrity'

afterEach(() => {
  setRemoteMobilityGraph(null)
  setRemoteCandidateLines([])
})

function graphFor(network: 'ddd' | 'aftu' | 'tata' = 'ddd', method = 'source_documented'): RemoteMobilityGraph {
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
      calculable: true,
      stops: [],
      stopIds: [],
      segments: [{ stops: ['Dakar', 'Colobane', 'Rufisque'], stopIds: ['ddd-stop-1', 'ddd-stop-2', 'ddd-stop-3'], firstSequence: 1, lastSequence: 3 }],
    })
  })

  it('keeps a direction with missing leading ranks partial', () => {
    const graph = graphFor()
    graph.ordered_line_stops[0].stop_sequence = 3
    graph.ordered_line_stops[1].stop_sequence = 4
    graph.ordered_line_stops[2].stop_sequence = 5
    expect(documentaryDirections(graph, 'ddd-line')[0]).toMatchObject({
      valid: false,
      calculable: true,
      missingSequences: [1, 2],
      stops: [],
      segments: [{ stops: ['Dakar', 'Colobane', 'Rufisque'], firstSequence: 3, lastSequence: 5 }],
    })
  })

  it('rejects a rank gap instead of joining the stops around it', () => {
    const graph = graphFor()
    graph.ordered_line_stops[1].stop_sequence = 3
    graph.ordered_line_stops[2].stop_sequence = 4
    expect(documentaryDirections(graph, 'ddd-line')[0]).toMatchObject({
      valid: false,
      calculable: true,
      missingSequences: [2],
      segments: [
        { stops: ['Dakar'], stopIds: ['ddd-stop-1'] },
        { stops: ['Colobane', 'Rufisque'], stopIds: ['ddd-stop-2', 'ddd-stop-3'] },
      ],
    })
  })

  it('quarantines duplicate ranks while preserving a later calculable segment', () => {
    const graph = graphFor()
    graph.ordered_line_stops[2].stop_sequence = 2
    graph.ordered_line_stops.push(
      { id: 'ddd-call-4', direction_id: 'ddd-outbound', stop_id: 'ddd-stop-4', stop_sequence: 3, stop: { id: 'ddd-stop-4', canonical_name: 'Pikine' } },
      { id: 'ddd-call-5', direction_id: 'ddd-outbound', stop_id: 'ddd-stop-5', stop_sequence: 4, stop: { id: 'ddd-stop-5', canonical_name: 'Thiaroye' } },
    )
    graph.reference_stops.push(
      { id: 'ddd-stop-4', canonical_name: 'Pikine' },
      { id: 'ddd-stop-5', canonical_name: 'Thiaroye' },
    )
    expect(hasValidMobilityGraphRelations(graph)).toBe(true)
    expect(documentaryDirections(graph, 'ddd-line')[0]).toMatchObject({
      valid: false,
      calculable: true,
      missingSequences: [2],
      stops: [],
      segments: [
        { stops: ['Dakar'], firstSequence: 1, lastSequence: 1 },
        { stops: ['Pikine', 'Thiaroye'], firstSequence: 3, lastSequence: 4 },
      ],
    })
  })

  it('rejects a missing stop name and a mismatched nested stop identity', () => {
    const missing = graphFor()
    missing.ordered_line_stops[1].stop = null
    missing.reference_stops = missing.reference_stops.filter((stop) => stop.id !== 'ddd-stop-2')
    expect(documentaryDirections(missing, 'ddd-line')[0]).toMatchObject({
      valid: false,
      calculable: false,
      missingSequences: [2],
      stops: [],
    })

    const mismatched = graphFor()
    mismatched.ordered_line_stops[1].stop!.id = 'another-stop'
    // One ambiguous call is quarantined; it must not discard the whole snapshot.
    expect(hasValidMobilityGraphRelations(mismatched)).toBe(true)
    expect(documentaryDirections(mismatched, 'ddd-line')[0]).toMatchObject({
      valid: false,
      calculable: false,
      missingSequences: [2],
      stops: [],
    })
  })

  it('does not expose a candidate line when its sequence is incomplete', async () => {
    const payloads = (['ddd', 'aftu', 'tata'] as const).map((network) => graphFor(network))
    payloads[0].ordered_line_stops[1].stop_sequence = 3
    payloads[0].ordered_line_stops[2].stop_sequence = 4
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
    expect(result.candidateLines?.some((line) => line.network === 'ddd' && line.waypoints.length === 0)).toBe(true)
  })

  it('retains competing outbound claims as separate candidates', async () => {
    const payloads = (['ddd', 'aftu', 'tata'] as const).map((network) => graphFor(network))
    payloads[0].directions.push({
      ...payloads[0].directions[0],
      id: 'ddd-second-outbound',
    })
    payloads[0].ordered_line_stops.push(...payloads[0].ordered_line_stops.map((row, index) => ({
      ...row,
      id: `second-${row.id}`,
      direction_id: 'ddd-second-outbound',
      stop_sequence: index === 2 ? 5 : row.stop_sequence,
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
    expect(result.candidateLines?.filter((line) => line.network === 'ddd').some((line) => line.waypoints.length === 3)).toBe(true)
    expect(result.candidateLines?.filter((line) => line.network === 'ddd').some((line) => line.waypoints.length === 0)).toBe(true)
  })
  it('uses the same strict sequence gate for stop and frequency answers', () => {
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
    setRemoteCandidateLines([candidate])
    setRemoteMobilityGraph(complete)

    expect(answerMobilityKnowledge('arrêts DDD 999')?.text).toContain('Dakar → Colobane → Rufisque')
    expect(answerMobilityKnowledge('fréquence DDD 999')?.text).toContain('7–10 min')

    const incomplete = graphFor()
    incomplete.ordered_line_stops[1].stop_sequence = 3
    incomplete.ordered_line_stops[2].stop_sequence = 4
    incomplete.service_patterns.push({
      id: 'pattern-ddd',
      direction_id: 'ddd-outbound',
      pattern_type: 'estimated_frequency',
      headway_min_minutes: 7,
      headway_max_minutes: 10,
      status: 'candidate',
    })
    setRemoteMobilityGraph(incomplete)
    const partialReply = answerMobilityKnowledge('arrêts DDD 999')?.text ?? ''
    expect(partialReply).not.toContain('Dakar → Colobane → Rufisque')
    expect(partialReply).toContain('Colobane → Rufisque')
    expect(partialReply).toContain('rang(s) manquant(s) : 2')
    expect(answerMobilityKnowledge('fréquence DDD 999')?.text).toContain('7–10 min')
    expect(answerMobilityKnowledge('fréquence DDD 999')?.text).toContain('à confirmer')

    const derivedReturn = graphFor('ddd', 'reverse_derived')
    derivedReturn.directions[0].direction_code = 'return_reverse_candidate'
    setRemoteMobilityGraph(derivedReturn)
    const returnReply = answerMobilityKnowledge('arrêts retour DDD 999')?.text ?? ''
    expect(returnReply).toContain('Retour (candidat partiel — sens inverse candidat, non certifié) : Rufisque → Colobane → Dakar')
  })

})

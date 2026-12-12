import { afterEach, expect, it } from 'vitest'
import { answerMobilityKnowledge, setRemoteCandidateLines, setRemoteMobilityGraph, setRemoteTrafficSnapshot, type RemoteMobilityGraph } from './mobilityKnowledge'
import { documentaryDirections } from './documentaryGraph'
import { refreshSupabaseGraph } from './supabaseGraph'
import { createConversationMemory } from './conversation'
import { copilotAnswer } from './copilot'

const now = Date.parse('2026-12-12T08:00:00Z')
const date = (age: number) => new Date(now - age).toISOString()
const graph = (method: string): RemoteMobilityGraph => ({
  graph_only: true, generated_at: date(0), networks: [{ code: 'ddd', id: 'd' }],
  lines: [{ id: 'x', code: '999', network_id: 'd', status: 'candidate', source_id: 'source' }],
  mobility_sources: [{ id: 'source', name: 'Fixture', url: 'https://example.org/fixture' }],
  directions: [{ id: 'back', line_id: 'x', status: 'verified', direction_code: 'inbound',
    direction_method: method, origin_label: 'Fin', destination_label: 'Début' }],
  ordered_line_stops: ['Fin', 'Centre', 'Début'].map((s, i) => ({ id: String(i), direction_id: 'back',
    stop_id: s, stop_sequence: i + 1, stop: { id: s, canonical_name: s } })),
  service_patterns: [{ id: 'p', direction_id: 'back', pattern_type: 'estimated_frequency', headway_minutes: 13, status: 'candidate' }],
  stop_network_memberships: [], reference_stops: [], transfers: [], data_assertions: [],
})

afterEach(() => {
  setRemoteTrafficSnapshot(null)
  setRemoteCandidateLines([])
  setRemoteMobilityGraph(null)
})

it.each(['reverse_derived', 'reverse_order_candidate', '', 'unknown'])('never borrows a %s reverse, not even an exact reversal marked verified', async method => {
  const data = graph(method)
  const load = await refreshSupabaseGraph({ endpoint: 'https://example.org', publishableKey: '' }, async () => Response.json(data))
  expect(load.ok).toBe(true)
  expect(load.candidateLines).toEqual([]) // no directions[0] fallback
  data.directions.push({ ...data.directions[0], id: 'go', direction_code: 'outbound', direction_method: 'source_documented', origin_label: 'Début', destination_label: 'Fin' })
  data.ordered_line_stops.push(...[...data.ordered_line_stops].reverse().map((r, i) => ({ ...r, id: `a${i}`, direction_id: 'go', stop_sequence: i + 1 })))
  const loaded = await refreshSupabaseGraph({ endpoint: 'https://example.org', publishableKey: '' }, async () => Response.json(data))
  setRemoteMobilityGraph(loaded.graph!)
  setRemoteCandidateLines(loaded.candidateLines!)
  const text = (q: string) => answerMobilityKnowledge(q)?.text
  expect(text('arrêts retour DDD 999')).toContain('Sens retour masqué')
  expect(text('arrêts retour DDD 999')).not.toContain('Fin → Centre')
  expect(text('fréquence DDD 999')).not.toContain('13 min')
  expect(text('trajet DDD de Fin à Début')).not.toContain('DDD 999')
})

it('refuses an unresolved occurrence, broken rank or mismatched stop ID without joining around it', () => {
  for (const invalid of [{ stop: null }, { stop_sequence: 1 }, { stop_sequence: 4 }, { stop_id: 'other-id' }]) {
    const data = graph('source_documented')
    Object.assign(data.ordered_line_stops[1], invalid)
    expect(documentaryDirections(data, 'x')[0]).toMatchObject({ valid: false, stops: [], stopIds: [] })
  }
})

it('applies freshness at the time of the question, not the time of cache hydration', () => {
  const incident = { id: 'i', status: 'confirmed', title: 'Incident témoin', severity: 'high', incident_type: 'test', observed_at: date(10) }
  const ctx = { publishedAvailable: false, adminOnline: false }
  const reply = (time = now) => copilotAnswer('circulation à Dakar', ctx, createConversationMemory(), 'fr', time).text
  const sample = { generated_at: date(0), realtime: false as const, confirmed_traffic_incidents: [incident], traffic_sources: [], traffic_candidates: [] }
  setRemoteTrafficSnapshot(sample)
  expect(reply()).toContain(incident.title)
  expect(reply(now + 3_600_000)).not.toContain(incident.title)
  for (const patch of [{ status: 'unverified' }, { expires_at: date(0) }, { expires_at: 'invalid' },
    { observed_at: null }, { observed_at: date(3_600_000) }, { observed_at: date(-10) }, { observed_at: '2026-12-12T07:45:00' }]) {
    setRemoteTrafficSnapshot({ ...sample, confirmed_traffic_incidents: [{ ...incident, ...patch }] })
    expect(reply()).not.toContain(incident.title)
  }
  setRemoteTrafficSnapshot({ ...sample, confirmed_traffic_incidents: [], traffic_candidates: [{ ...incident, status: 'unverified', source_published_at: date(3_600_000) }] })
  expect(reply()).not.toContain(incident.title)
})

it('rejects an unusable remote graph instead of showing a candidate', async () => {
  const data = graph('source_documented')
  data.reference_stops = [{ id: 'Fin', canonical_name: 'Fin' }, { id: 'Centre', canonical_name: 'Centre' }, { id: 'Début', canonical_name: 'Début' }]
  data.ordered_line_stops[1].stop_id = 'missing-stop'
  const load = await refreshSupabaseGraph({ endpoint: 'https://example.org', publishableKey: '' }, async () => Response.json(data))
  expect(load).toMatchObject({ ok: false })
})

it('rejects a missing stop reference or a broken cadence instead of presenting it', async () => {
  const brokenStop = graph('source_documented')
  brokenStop.reference_stops = []
  brokenStop.ordered_line_stops[0].stop = null
  expect(await refreshSupabaseGraph({ endpoint: 'https://example.org', publishableKey: '' }, async () => Response.json(brokenStop))).toMatchObject({ ok: false })

  const badCadence = graph('source_documented')
  badCadence.service_patterns[0].headway_min_minutes = 40
  badCadence.service_patterns[0].headway_max_minutes = 10
  expect(await refreshSupabaseGraph({ endpoint: 'https://example.org', publishableKey: '' }, async () => Response.json(badCadence))).toMatchObject({ ok: false })
})

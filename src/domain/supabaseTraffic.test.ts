import { afterEach, describe, expect, it } from 'vitest'
import { answerMobilityKnowledge, setRemoteTrafficSnapshot } from './mobilityKnowledge'
import { refreshSupabaseTraffic } from './supabaseTraffic'

function response(payload: unknown) {
  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  })
}

const now = Date.parse('2026-11-12T06:47:00Z')

describe('validation du flux Supabase de circulation', () => {
  afterEach(() => setRemoteTrafficSnapshot(null))

  it('rejette une ligne mal formée sans remplacer la mémoire de circulation', async () => {
    setRemoteTrafficSnapshot({
      generated_at: '2026-11-12T06:45:00Z',
      realtime: false,
      confirmed_traffic_incidents: [{
        id: 'existing-incident',
        title: 'Incident déjà en mémoire',
        incident_type: 'accident',
        severity: 'high',
        status: 'confirmed',
        observed_at: '2026-11-12T06:40:00Z',
      }],
      traffic_candidates: [],
      traffic_sources: [],
    })
    const result = await refreshSupabaseTraffic(async () => response({
      traffic_only: true,
      generated_at: '2026-11-12T06:45:00Z',
      confirmed_traffic_incidents: [null],
      traffic_candidates: [],
      traffic_sources: [],
    }))
    expect(result).toEqual({ ok: false, confirmed: 0, candidates: 0 })
    expect(answerMobilityKnowledge('circulation à Dakar', null, now)?.text)
      .toContain('Incident déjà en mémoire')
  })

  it('accepte une capture structurée et n’expose que les champs voyageurs nettoyés', async () => {
    const result = await refreshSupabaseTraffic(async () => response({
      traffic_only: true,
      generated_at: '2026-11-12T06:45:00Z',
      confirmed_traffic_incidents: [{
        id: 'incident-1',
        title: 'Accident confirmé de test',
        incident_type: 'accident',
        severity: 'high',
        status: 'confirmed',
        area_label: 'VDN',
        observed_at: '2026-11-12T06:40:00Z',
        source_url: 'https://example.com/incident',
      }],
      traffic_candidates: [],
      traffic_sources: [],
    }))
    expect(result).toEqual({ ok: true, confirmed: 1, candidates: 0 })
    const reply = answerMobilityKnowledge('circulation à Dakar', null, now)?.text ?? ''
    expect(reply).toContain('Accident confirmé de test')
    expect(reply).toContain('https://example.com/incident')
  })

  it('rejette une date de snapshot sans fuseau explicite', async () => {
    const result = await refreshSupabaseTraffic(async () => response({
      traffic_only: true,
      generated_at: '2026-11-12T06:45:00',
      confirmed_traffic_incidents: [],
      traffic_candidates: [],
      traffic_sources: [],
    }))
    expect(result.ok).toBe(false)
  })
})

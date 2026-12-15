import { afterEach, describe, expect, it } from 'vitest'
import { copilotAnswer } from './copilot'
import { createConversationMemory } from './conversation'
import { setRemoteTrafficSnapshot } from './mobilityKnowledge'

afterEach(() => setRemoteTrafficSnapshot(null))

describe('priorité des synthèses trafic récentes', () => {
  it('utilise la synthèse fraîche de l’onglet Alertes même sans snapshot Supabase en mémoire', () => {
    const now = Date.parse('2026-12-15T08:00:00Z')
    const context = {
      publishedAvailable: false,
      adminOnline: false,
      trafficSummaryFr: 'Accident confirmé sur la VDN.',
      trafficSummaryWo: null,
      trafficSummaryValidUntil: '2026-12-15T08:30:00Z',
    }
    const reply = copilotAnswer('Circulation à Dakar ?', context, createConversationMemory(), 'fr', now)
    expect(reply.text).toContain('Accident confirmé sur la VDN.')
    expect(reply.text).not.toContain('Aucun flux de circulation en temps réel n’est connecté')
  })
})

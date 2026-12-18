import { describe, expect, it } from 'vitest'
import { answerMobilityKnowledge } from './mobilityKnowledge'
import { copilotAnswer } from './copilot'
import { createConversationMemory } from './conversation'
import { publicPassengerText } from './publicText'
import { PASSENGER_LINE_SHEETS } from './passengerLineSheets'
import {
  VALIDATED_AFTU_DIRECTIONAL_SHEETS,
  reviewedAftu58Return,
  validatedDirectionalSheetsFor,
} from './validatedAftuDirectionalSheets'

const CONTEXT = { publishedAvailable: false, adminOnline: false }
const NOW = Date.parse('2026-12-10T09:00:00Z')

function ask(question: string) {
  return answerMobilityKnowledge(question)?.text ?? ''
}

/**
 * Les séquences directionnelles validées existent déjà dans le dépôt. Le
 * copilote doit les restituer au lieu de présenter la ligne comme vide ou
 * non documentée. Aucun horaire n'est déduit de ces listes.
 */
describe('copilote : les séquences AFTU déjà validées sont accessibles', () => {
  const expected = [
    { line: '88', outbound: 78, inbound: 81, corridor: 'MTOA ↔ Liberté 5' },
    { line: '89', outbound: 55, inbound: 53, corridor: 'Bargny ↔ Croisement Niague (Cité SICAP)' },
    { line: '90', outbound: 82, inbound: 82, corridor: 'Terminus 90 (Départ) ↔ Deni Birame Ndao Nord (Terminus)' },
    { line: '91', outbound: 70, inbound: 70, corridor: 'APIX ↔ Dougar' },
  ] as const

  it.each(expected)('restitue les deux sens réellement disponibles pour AFTU $line', (item) => {
    const reply = ask(`itinéraire AFTU ${item.line}`)
    expect(reply).toContain(`AFTU / TATA ${item.line}`)
    expect(reply).toContain(item.corridor)
    expect(reply).toContain(`Sens aller (${item.outbound} arrêts`)
    expect(reply).toContain(`Sens retour (${item.inbound} arrêts`)
    // Plus jamais « arrêts intermédiaires pas encore transcrits » sur ces lignes.
    expect(reply).not.toContain('pas encore transcrit')
    expect(reply).not.toContain('n’est pas documentée')
    // Ordre validé, pas un quai géolocalisé, et aucun horaire de passage.
    expect(reply).toContain('pas des quais géolocalisés ni des horaires de passage')
    expect(reply).not.toMatch(/\b\d+ min\b/)
  })

  it.each(expected)('donne au copilote voyageur les deux sens complets d’AFTU $line', (item) => {
    const memory = createConversationMemory()
    const reply = copilotAnswer(`ligne AFTU ${item.line}`, CONTEXT, memory, 'fr', NOW)
    expect(reply.text).toContain(`Sens aller (${item.outbound} arrêts`)
    expect(reply.text).toContain(`Sens retour (${item.inbound} arrêts`)
    expect(memory.lastKnowledgeLineId).toBe(`aftu:${item.line}`)
    // Aucune provenance documentaire ne fuit dans l'interface voyageur.
    expect(publicPassengerText(reply.text)).toBe(reply.text)
  })

  it('ne présente plus AFTU 90 comme non documentée', () => {
    expect(ask('AFTU 90')).not.toContain('n’est pas documentée')
    expect(ask('AFTU 90')).toContain('Sens aller (82 arrêts')
    expect(ask('ligne 90')).toContain('Sens aller (82 arrêts')
  })

  it('ne présente plus AFTU 88 comme incomplète', () => {
    expect(ask('AFTU 88')).not.toContain('arrêts intermédiaires pas encore transcrits')
    expect(ask('AFTU 88')).toContain('Sens aller (78 arrêts')
    expect(ask('AFTU 88')).toContain('Sens retour (81 arrêts')
  })

  it('répond à une question « retour » avec la seule liste retour', () => {
    const reply = ask('AFTU 90 retour')
    expect(reply).toContain('Sens retour (82 arrêts')
    expect(reply).not.toContain('Sens aller')
  })

  it('ne déduit jamais un sens de l’autre : un seul sens documenté le dit', () => {
    // 74 n'a que son aller dans la fiche : le retour n'est pas inversé.
    const reply = ask('itinéraire AFTU 74')
    expect(reply).not.toContain('Sens retour')
  })

  it('garde les fiches voyageurs et le copilote sur la même source', () => {
    for (const item of expected) {
      const sheets = PASSENGER_LINE_SHEETS.filter((sheet) => sheet.network === 'aftu' && sheet.line === item.line)
      const validated = validatedDirectionalSheetsFor(item.line)
      expect(validated.outbound?.labels.length).toBe(item.outbound)
      expect(validated.inbound?.labels.length).toBe(item.inbound)
      // Aucune séquence n'est recopiée : les deux lecteurs voient les mêmes libellés.
      expect(sheets.some((sheet) => sheet.labels === validated.outbound?.labels)).toBe(true)
      expect(sheets.some((sheet) => sheet.labels === validated.inbound?.labels)).toBe(true)
    }
  })

  it('admet uniquement la variante SAHM → COMICO de l’AFTU 58 avec ses 49 arrêts validés', () => {
    const back = validatedDirectionalSheetsFor('58').inbound
    expect(reviewedAftu58Return?.waypoints).toHaveLength(49)
    expect(back?.variant).toEqual({
      origin: 'SAHM / Gueule Tapée',
      destination: 'COMICO Yeumbeul / Terminus 43',
      validatedAt: '2026-12-08',
    })
    expect(back?.labels).toEqual(reviewedAftu58Return?.waypoints)
    expect(PASSENGER_LINE_SHEETS.some((sheet) => sheet.line === '58' && sheet.labels === back?.labels)).toBe(false)
  })

  it('n’admet que les fiches validées, jamais une fiche non vérifiée', () => {
    expect(VALIDATED_AFTU_DIRECTIONAL_SHEETS.map((sheet) => `${sheet.line}:${sheet.side}`).sort()).toEqual([
      '58:inbound',
      '83:inbound', '83:outbound',
      '84:inbound', '84:outbound',
      '88:inbound', '88:outbound',
      '89:inbound', '89:outbound',
      '90:inbound', '90:outbound',
      '91:inbound', '91:outbound',
    ])
    // 85 et 87 restent hors du corpus validé (conflit documentaire / non attribuée).
    for (const line of ['85', '87']) {
      expect(validatedDirectionalSheetsFor(line)).toEqual({ outbound: null, inbound: null })
      expect(ask(`AFTU ${line}`)).not.toContain('Sens aller')
    }
  })
})

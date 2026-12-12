import { describe, expect, it } from 'vitest'
import { answerMobilityKnowledge } from './mobilityKnowledge'
import { copilotAnswer } from './copilot'
import { createConversationMemory } from './conversation'
import { publicPassengerText } from './publicText'
import { PASSENGER_LINE_SHEETS } from './passengerLineSheets'
import {
  VALIDATED_AFTU_DIRECTIONAL_SHEETS,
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

it('isole le seul retour 58 validé pour COMICO et demande une vérification des terminus', () => {
  const { inbound, outbound } = validatedDirectionalSheetsFor('58')
  expect(outbound).toBeNull()
  expect(inbound?.labels).toHaveLength(49)
  const sheet = PASSENGER_LINE_SHEETS.find(s => s.labels === inbound?.labels)
  expect(sheet?.line).toBe('58')
  expect(sheet?.schedule).toBeUndefined()
  const reply = ask('TATA 58 retour')
  expect(reply).toContain('AFTU / TATA 58')
  expect(reply).toContain('SAHM / Gueule Tapée → COMICO Yeumbeul / Terminus 43')
  expect(reply).toContain('Sens retour (49 arrêts')
  expect(reply).toContain('Sham → Sham → Eglise Saint Joseph')
  expect(reply).not.toMatch(/Sens aller|\b\d+ min|\d{2}:\d{2}/)
  expect(ask('AFTU 58 aller')).not.toContain('Sham → Sham')
  expect(ask('AFTU 58 aller')).toMatch(/Fass Mbao/)
  expect(ask('fréquence ligne 58')).not.toMatch(/\b(9|12|15) min/)
  expect(ask('ligne 87')).toMatch(/Maristes/)
  expect(ask('AFTU 89')).toMatch(/équivalence.*pas (établie|confirmée)/i)
})

it('distingue le sens publié DDD 218 des terminus incompatibles et des horaires aux arrêts', () => {
  const reply = ask('DDD 218')
  expect(reply).toMatch(/15 repères/)
  expect(reply).toMatch(/217/)
  expect(reply).toMatch(/Rufisque/)
  expect(ask('DDD 218 retour')).not.toMatch(/15 repères dans l’ordre|Patte d/)
  expect(ask('Dernier départ DDD 218')).toMatch(/19:30[\s\S]+20:30/)
  expect(ask('Dernier départ DDD 218')).toMatch(/25\/06\/2025/)
  expect(ask('Dernier départ DDD 217')).not.toMatch(/19:30|20:30/)
  expect(ask('DDD 217')).not.toMatch(/→.*→/)
  expect(ask('DDD 233')).not.toMatch(/→.*→/)
  expect(ask('Fréquence DDD 233')).toMatch(/15 min.*20 min.*25 min/s)
  expect(ask('Fréquence DDD 233')).toMatch(/pas des heures de passage/)
})

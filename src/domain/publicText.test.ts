import { describe, expect, it } from 'vitest'
import { exposesExternalSource, publicPassengerText } from './publicText'

describe('texte voyageur sans provenance', () => {
  it('retire une ligne de source en fin de réponse et garde toute la substance', () => {
    const raw = [
      'Ticket TER, aller simple de référence :',
      '• 2e classe : 500 F CFA (1 zone).',
      'Source : https://www.terdakar.sn/ticket/',
      'Consultée le 2026-10-10 · date de publication non précisée. Référence documentaire, pas un suivi en direct.',
    ].join('\n')
    const publicText = publicPassengerText(raw)
    expect(publicText).toContain('Ticket TER, aller simple de référence :')
    expect(publicText).toContain('• 2e classe : 500 F CFA (1 zone).')
    expect(publicText).not.toMatch(/https?:\/\//)
    expect(publicText).not.toMatch(/Source\s*:/i)
    expect(publicText).not.toMatch(/Consult[ée]e le/i)
    expect(publicText).not.toMatch(/Référence documentaire/i)
  })

  it('coupe une provenance inline en conservant les horaires de service', () => {
    const raw =
      'Fréquences officielles de référence : lun.–sam. · 05:35–22:00 · 8 min; dim. · 06:30–22:00 · 20 min. ' +
      'Source : TER / SETER (https://aps.sn/train). Vérifiée le 20/11/2026.'
    const publicText = publicPassengerText(raw)
    expect(publicText).toBe('Fréquences officielles de référence : lun.–sam. · 05:35–22:00 · 8 min; dim. · 06:30–22:00 · 20 min.')
    expect(exposesExternalSource(publicText)).toBe(false)
  })

  it('ne confond pas « de référence : » (formule voyageur) avec une source', () => {
    const raw = 'Grille de référence du tableau TER :\n• Dakar ↔ Diamniadio : 8 min\nSource de la référence : https://example.org/a. Fiche opérateur : https://example.org/b.'
    const publicText = publicPassengerText(raw)
    expect(publicText).toContain('Grille de référence du tableau TER :')
    expect(publicText).toContain('• Dakar ↔ Diamniadio : 8 min')
    expect(publicText).not.toMatch(/https?:\/\//)
  })

  it('retire un renvoi interne aux sources sans perdre la réserve utile', () => {
    const raw = 'Trajet calculé entre arrêts. Les options et les sources sont dans Trajet.'
    expect(publicPassengerText(raw)).toBe('Trajet calculé entre arrêts.')
  })

  it('est idempotent et sûr sur les entrées vides', () => {
    const raw = 'Ligne AFTU 53 : Keur Massar → Dakar\nSource : https://example.org/aftu-53\nConsultée le 2026-10-09.'
    const once = publicPassengerText(raw)
    expect(publicPassengerText(once)).toBe(once)
    expect(publicPassengerText('')).toBe('')
  })

  it('préserve les réserves de service qui ne sont pas de la provenance', () => {
    const raw = 'Les créneaux en gare sont théoriques ; ce n’est pas un passage en temps réel. Voir la gare et le sens dans Explorer.'
    expect(publicPassengerText(raw)).toBe(raw)
  })

  it('signale un texte qui expose encore une source', () => {
    expect(exposesExternalSource('Voir https://example.org')).toBe(true)
    expect(exposesExternalSource('Source : un opérateur')).toBe(true)
    expect(exposesExternalSource('Grille de référence : 8 min')).toBe(false)
    expect(exposesExternalSource('')).toBe(false)
  })
})

describe('régression : contenus voyageur préservés', () => {
  it('garde la réserve qui suit une provenance inline', () => {
    const raw =
      'Je connais la fréquence officielle de référence du BRT (6 minutes), mais je ne dispose actuellement d’aucune heure de prochain passage fiable. ' +
      'Source : CETUD / SunuBRT (https://www.sunubrt.sn). Référence présente dans le dépôt · vérification en ligne non documentée. ' +
      'Une fréquence seule ne permet pas de déduire un départ imminent.'
    const publicText = publicPassengerText(raw)
    expect(publicText).toContain('aucune heure de prochain passage fiable')
    expect(publicText).toContain('Une fréquence seule ne permet pas de déduire un départ imminent.')
    expect(publicText).not.toMatch(/sunubrt|vérification en ligne/i)
  })

  it('ne coupe jamais une URL en laissant un fragment de domaine', () => {
    const publicText = publicPassengerText('Fiche opérateur : https://www.terdakar.sn/les_horaires_des_trains/.')
    expect(publicText).not.toMatch(/terdakar|sn\//i)
  })

  it('respecte l’espace française avant les deux-points', () => {
    expect(publicPassengerText('Grille de référence du tableau TER :\n• 8 min')).toContain('TER :')
  })
})

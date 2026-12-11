import { describe, expect, it } from 'vitest'
import { getServiceDisplayState, serviceDisplayLabel, serviceWindowForDay } from './serviceStatus'
import { NETWORK_REFERENCE_DATA } from './frequencies'

/** Jeudi 8 octobre 2026, 12:00 UTC = 12:00 à Dakar (UTC+00 toute l'année). */
const day = (utc: string) => Date.parse(utc)

function terWindow(now: number) {
  const network = NETWORK_REFERENCE_DATA.ter
  const { start, end } = serviceWindowForDay(now, network.officialFrequencies, { start: network.serviceStart, end: network.serviceEnd })
  return getServiceDisplayState(now, start, end)
}

function brtWindow(now: number) {
  const network = NETWORK_REFERENCE_DATA.brt
  const { start, end } = serviceWindowForDay(now, network.officialFrequencies, { start: network.serviceStart, end: network.serviceEnd })
  return getServiceDisplayState(now, start, end)
}

describe('libellé de service affiché sous <strong> — TER et BRT', () => {
  it('affiche « Fin de service » pour un réseau TER terminé', () => {
    // Dimanche 22 novembre 2026, 03:00 à Dakar : bien après la fin du service.
    const state = terWindow(day('2026-11-22T03:00:00Z'))
    expect(state.status).toBe('FINISHED')
    expect(state.label).toBe('Fin de service')
    expect(state.showCountdown).toBe(false)
  })

  it('affiche « Fin de service » pour le BRT après 21 h', () => {
    const state = brtWindow(day('2026-10-08T21:30:00Z'))
    expect(state.status).toBe('FINISHED')
    expect(state.label).toBe('Fin de service')
    expect(state.showCountdown).toBe(false)
  })

  it('annonce « Reprise dans N min » dans la dernière heure avant l’ouverture du TER', () => {
    const state = terWindow(day('2026-11-22T06:05:00Z'))
    expect(state.status).toBe('UPCOMING')
    expect(state.label).toBe('Reprise dans 12 min')
    expect(state.minutesUntilStart).toBe(12)
    expect(state.showCountdown).toBe(false)
  })

  it('annonce la reprise du BRT sans compte à rebours vert', () => {
    // BRT : ouverture à 06:00 ; à 05:30 la fenêtre de reprise est ouverte.
    const state = brtWindow(day('2026-10-08T05:30:00Z'))
    expect(state.status).toBe('UPCOMING')
    expect(state.label).toBe('Reprise dans 30 min')
    expect(state.showCountdown).toBe(false)
  })

  it('garde le comportement actuel en service actif : libellé neutre, décompte autorisé', () => {
    for (const state of [terWindow(day('2026-10-08T12:00:00Z')), brtWindow(day('2026-10-08T12:00:00Z'))]) {
      expect(state.status).toBe('ACTIVE')
      expect(state.label).toBe('En service')
      expect(state.showCountdown).toBe(true)
    }
  })

  it('produit exactement les trois formulations autorisées, sans <small> ni horloge', () => {
    expect(serviceDisplayLabel('FINISHED')).toBe('Fin de service')
    expect(serviceDisplayLabel('ACTIVE')).toBe('En service')
    expect(serviceDisplayLabel('UPCOMING', 1)).toBe('Reprise dans 1 min')
    expect(serviceDisplayLabel('UPCOMING', 12)).toBe('Reprise dans 12 min')
    expect(serviceDisplayLabel('UPCOMING', 73)).toBe('Reprise dans 1 h 13')
    expect(serviceDisplayLabel('UPCOMING', 60)).toBe('Reprise dans 1 h')
    // Aucun libellé ne contient de balisage ni d'horloge textuelle.
    for (const label of [
      serviceDisplayLabel('FINISHED'),
      serviceDisplayLabel('ACTIVE'),
      serviceDisplayLabel('UPCOMING', 12),
    ]) {
      expect(label).not.toMatch(/<|>|\d{2}:\d{2}/)
    }
  })

  it('sans minute connue, annonce la reprise sans inventer de durée', () => {
    expect(serviceDisplayLabel('UPCOMING', null)).toBe('Reprise')
    expect(serviceDisplayLabel('UPCOMING', undefined)).toBe('Reprise')
  })

  it('ne dépend ni du réseau ni d’une horloge de passage', () => {
    // Deux réseaux différents à la même heure de fin donnent le même libellé.
    const closed = getServiceDisplayState(day('2026-10-08T23:00:00Z'), '06:00', '21:00')
    expect(closed).toEqual({ status: 'FINISHED', label: 'Fin de service', showCountdown: false })
  })
})

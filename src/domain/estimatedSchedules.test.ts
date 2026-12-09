import { describe, expect, it } from 'vitest'
import { AFTU_ESTIMATED_LINE_SCHEDULES, DDD_ESTIMATED_LINE_SCHEDULES } from './estimatedSchedules'

describe('affiches horaires estimatives des réseaux', () => {
  it('conserve les 24 horaires candidats AFTU mais identifie la seule référence CETUD utilisable pour le compte à rebours', () => {
    expect(AFTU_ESTIMATED_LINE_SCHEDULES).toHaveLength(24)
    expect(AFTU_ESTIMATED_LINE_SCHEDULES.some((line) => ['79', '80', '81'].includes(line.line))).toBe(false)
    expect(AFTU_ESTIMATED_LINE_SCHEDULES.find((line) => line.line === '42')).toMatchObject({
      weekday: { start: '05:50', end: '21:50', interval: '15 min' },
      saturday: { start: '06:00', end: '21:50', interval: '25 min' },
      sunday: { start: '06:00', end: '21:50', interval: '25 min' },
    })
    expect(AFTU_ESTIMATED_LINE_SCHEDULES.find((line) => line.line === '5')?.sunday?.interval).toBe('20 min')
    expect(AFTU_ESTIMATED_LINE_SCHEDULES.find((line) => line.line === '84')).toMatchObject({
      weekday: { start: '06:00', end: '21:00', interval: '14 min' },
      sourceLabel: 'CETUD · fréquence 14 min transmise par le responsable',
    })
  })

  it('recense les 9 lignes DDD dont l’identifiant concorde avec le catalogue et conserve la ligne 1 sans fréquence', () => {
    expect(DDD_ESTIMATED_LINE_SCHEDULES).toHaveLength(11)
    expect(DDD_ESTIMATED_LINE_SCHEDULES.find((line) => line.line === '1')).toMatchObject({
      weekday: null,
      saturday: null,
      sunday: null,
      sourceUrl: 'https://demdikk.sn/',
      sourceLabel: 'Dakar Dem Dikk · départs publiés',
      note: expect.stringContaining('Parcelles Assainies, premier départ 05:30 et dernier 20:30'),
    })
    expect(DDD_ESTIMATED_LINE_SCHEDULES.find((line) => line.line === '218')?.sunday).toBeNull()
    expect(DDD_ESTIMATED_LINE_SCHEDULES.find((line) => line.line === '233')).toMatchObject({
      weekday: { start: '07:00', end: '21:00', interval: '15 min' },
      saturday: { start: '07:30', end: '20:50', interval: '20 min' },
      sunday: { start: '08:00', end: '20:55', interval: '25 min' },
      sourceLabel: 'Moovit · grille par arrêt, Palais vers Baux Maraîchers',
    })
    expect(DDD_ESTIMATED_LINE_SCHEDULES.find((line) => line.line === '319')).toMatchObject({
      weekday: { start: '06:55', end: '21:48', interval: '19 min' },
      saturday: { start: '07:05', end: '21:35', interval: '29 min' },
      sunday: { start: '07:05', end: '21:35', interval: '29 min' },
      sourceLabel: 'Moovit · horaires de la ligne 319',
    })
    expect(DDD_ESTIMATED_LINE_SCHEDULES.some((line) => ['2A', '15', '403', '404B'].includes(line.line))).toBe(false)
    expect(AFTU_ESTIMATED_LINE_SCHEDULES.some((line) => line.line === '2B')).toBe(false)
  })

  it('ne laisse aucune plage de service incomplète pour les lignes estimées', () => {
    for (const line of [...AFTU_ESTIMATED_LINE_SCHEDULES, ...DDD_ESTIMATED_LINE_SCHEDULES]) {
      for (const window of [line.weekday, line.saturday, line.sunday]) {
        if (!window) continue
        expect(window.start).toMatch(/^\d{2}:\d{2}$/)
        expect(window.end).toMatch(/^\d{2}:\d{2}$/)
        expect(window.interval.length).toBeGreaterThan(0)
      }
      expect(line.sourceUrl).toMatch(/^https:\/\//)
    }
  })
})

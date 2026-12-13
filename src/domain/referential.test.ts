import { describe, expect, it } from 'vitest'
import { ALL_CORRIDOR_STOPS, CORRIDOR_LINES } from './corridors'
import {
  REFERENTIAL_LINES,
  REFERENTIAL_NETWORKS,
  REFERENTIAL_STOPS,
  findReferentialLine,
  findReferentialStops,
  linesForStop,
  nearestReferentialStops,
  publishedServiceWindow,
  referentialConsistencyIssues,
  referentialKnowledgeSummary,
  stopsBetween,
} from './referential'

describe('référentiel central des mobilités', () => {
  it('ne contient que les arrêts réels des corridors : aucun arrêt fictif (TER/BRT continus, DDD/AFTU-TATA pointillés)', () => {
    expect(REFERENTIAL_STOPS.map((stop) => stop.id).sort())
      .toEqual(ALL_CORRIDOR_STOPS.map((stop) => stop.id).sort())
    // 13 TER + 23 BRT + 14 DDD + 13 AFTU + 6 TATA (sources) = 69
    expect(REFERENTIAL_STOPS.length).toBe(ALL_CORRIDOR_STOPS.length)
    expect(REFERENTIAL_STOPS.length).toBeGreaterThanOrEqual(36)
    expect(referentialConsistencyIssues()).toEqual([])
  })

  it('distingue la preuve du nom, des coordonnées, de la séquence et des alias', () => {
    const byId = Object.fromEntries(REFERENTIAL_STOPS.map((stop) => [stop.id, stop]))
    expect(byId['ter-dakar'].propertyEvidence).toEqual({
      name: 'PUBLISHED',
      coordinates: 'UNVERIFIED',
      sequence: 'UNVERIFIED',
      aliases: 'UNVERIFIED',
    })
    expect(byId['brt-petersen'].propertyEvidence.coordinates).toBe('UNVERIFIED')
    expect(byId['ddd-petersen'].propertyEvidence.name).toBe('PUBLISHED')
    expect(byId['aftu-petersen'].propertyEvidence.name).toBe('UNVERIFIED')
    expect(REFERENTIAL_STOPS.every((stop) => stop.verification === 'UNVERIFIED')).toBe(true)
    expect(REFERENTIAL_STOPS.every((stop) => stop.propertyEvidence.coordinates !== 'VERIFIED')).toBe(true)
  })

  it('regroupe AFTU et TATA dans un seul réseau de référence (pointillés légers)', () => {
    const byId = Object.fromEntries(REFERENTIAL_NETWORKS.map((network) => [network.id, network]))
    expect(byId.ter.integrationStatus).toBe('REFERENCE_NETWORK')
    expect(byId.brt.integrationStatus).toBe('REFERENCE_NETWORK')
    // Après ajustement visuel : DDD, AFTU, TATA ont des arrêts de référence en pointillés légers + pastilles
    expect(byId.ddd.integrationStatus).toBe('REFERENCE_NETWORK')
    expect(byId.aftu_tata.integrationStatus).toBe('REFERENCE_NETWORK')
    expect(byId.ddd.classification).toBe('BUS_URBAN')
    expect(byId.aftu_tata.classification).toBe('MINIBUS')
    expect(byId.ddd.frequencyStatus).toBe('UNKNOWN')
    expect(byId.aftu_tata.frequencyStatus).toBe('UNKNOWN')
  })

  it('conserve la provenance propre à DDD et AFTU/TATA', () => {
    const byId = Object.fromEntries(REFERENTIAL_STOPS.map((stop) => [stop.id, stop]))
    expect(byId['ddd-petersen'].source.authority).toBe('DDD')
    expect(byId['ddd-petersen'].source.sourceUrl).toContain('demdikk.sn')
    expect(byId['aftu-petersen'].source.authority).toBe('CETUD')
    expect(byId['aftu-petersen'].source.sourceUrl).toContain('cetud.sn')
  })

  it('retrouve un arrêt par nom, alias et variante orthographique', () => {
    expect(findReferentialStops('petersen')[0]?.id).toBe('brt-petersen')
    expect(findReferentialStops('Gare de Petersen')[0]?.id).toBe('brt-petersen')
    expect(findReferentialStops('guédiawaye')[0]?.id).toBe('brt-prefecture-guediawaye')
    expect(findReferentialStops('keur mbaye fall')[0]?.id).toBe('ter-mbao')
    expect(findReferentialStops('nimportequoi')).toEqual([])
  })

  it('retrouve une ligne par numéro ou nom, avec ses terminus', () => {
    const b1 = findReferentialLine('B1')
    expect(b1?.shortName).toBe('B1')
    expect(b1?.terminusFrom).toContain('Petersen')
    expect(b1?.terminusTo).toContain('Guédiawaye')
    expect(findReferentialLine('ter')?.shortName).toBe('TER')
    expect(findReferentialLine('ligne 999')).toBeNull()
  })

  it('liste les lignes desservant un arrêt et les arrêts entre deux points dans le bon sens', () => {
    expect(linesForStop('brt-petersen').map((line) => line.shortName)).toContain('B1')
    const b1 = REFERENTIAL_LINES.find((line) => line.id === 'brt-b1')!
    const forward = stopsBetween(b1, 'brt-petersen', 'brt-dial-diop')!
    expect(forward.map((stop) => stop.id)).toEqual(['brt-petersen', 'brt-grande-mosquee', 'brt-place-nation', 'brt-dial-diop'])
    // Le calcul inverse reste disponible comme candidat, sans prouver le service retour.
    const reverseCandidate = stopsBetween(b1, 'brt-dial-diop', 'brt-petersen')!
    expect(reverseCandidate.map((stop) => stop.id)).toEqual([
      'brt-dial-diop',
      'brt-place-nation',
      'brt-grande-mosquee',
      'brt-petersen',
    ])
    expect(stopsBetween(b1, 'brt-petersen', 'ter-dakar')).toBeNull()
  })

  it('donne les bornes publiées des fenêtres de service, jamais des passages observés', () => {
    const ter = publishedServiceWindow('ter')
    expect(ter.status).toBe('SCHEDULED')
    expect(ter.firstDeparture).toBe('05:35')
    expect(ter.lastDeparture).toBe('22:00')
    expect(ter.note).toContain('pas des passages observés')
    const brt = publishedServiceWindow('brt')
    expect(brt.lastDeparture).toBe('21:00')
    const ddd = publishedServiceWindow('ddd')
    expect(ddd.status).toBe('UNKNOWN')
    expect(ddd.lastDeparture).toBeNull()
  })

  it('trouve l’arrêt le plus proche avec une distance réelle', () => {
    const nearest = nearestReferentialStops({ lat: 14.6760, lon: -17.4335 }, 1)
    expect(nearest[0].stop.id).toBe('ter-dakar')
    expect(nearest[0].distanceM).toBeLessThan(500)
  })

  it('l’état des connaissances cite le confirmé et le manquant sans inventer', () => {
    const summary = referentialKnowledgeSummary()
    expect(summary).toContain('Confirmé dans le référentiel')
    expect(summary).toContain('Non confirmé')
    expect(summary).toContain('Dakar Dem Dikk')
    expect(summary).toContain('AFTU / TATA')
    expect(summary).not.toContain('temps réel connecté')
  })

  it('les lignes du référentiel reprennent exactement les corridors', () => {
    expect(REFERENTIAL_LINES.length).toBe(CORRIDOR_LINES.length)
    for (const line of REFERENTIAL_LINES) {
      const origin = CORRIDOR_LINES.find((candidate) => candidate.id === line.id)
      expect(origin?.stopIds).toEqual(line.stopIds)
    }
  })
})

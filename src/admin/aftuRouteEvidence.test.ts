import { describe, expect, it } from 'vitest'
import { AFTU_ROUTE_EVIDENCE, getAftuRouteEvidence } from './aftuRouteEvidence'

describe('adaptateur de preuves AFTU', () => {
  it('charge les 29 fiches de parcours sans les injecter dans le catalogue public', () => {
    expect(AFTU_ROUTE_EVIDENCE).toHaveLength(29)
    expect(new Set(AFTU_ROUTE_EVIDENCE.map((route) => route.line)).size).toBe(29)
    expect(getAftuRouteEvidence('86')?.outbound.waypoints).toHaveLength(68)
    expect(getAftuRouteEvidence('82')?.outbound.waypoints).toHaveLength(51)
    expect(getAftuRouteEvidence('82')?.inbound.waypoints).toHaveLength(49)
    expect(getAftuRouteEvidence('86')?.inbound.waypoints).toHaveLength(64)
    expect(getAftuRouteEvidence('87')?.outbound.waypoints).toHaveLength(68)
    expect(getAftuRouteEvidence('87')?.inbound.waypoints).toHaveLength(71)
    expect(AFTU_ROUTE_EVIDENCE.every((route) => route.network === 'aftu')).toBe(true)
    expect(AFTU_ROUTE_EVIDENCE.every((route) => route.serviceWindow.start === '05:30' && route.serviceWindow.end === '22:00')).toBe(true)
  })

  it('maintient les heures invalidées de la ligne 86 hors des horaires exploitables', () => {
    const route = getAftuRouteEvidence('86')
    expect(route?.outbound.waypoints).toHaveLength(68)
    expect(route?.inbound.waypoints).toHaveLength(64)
    expect(route?.outbound.timetableEntries).toBe(0)
    expect(route?.inbound.timetableEntries).toBe(0)
    expect(route?.outbound.hasPerStopTimes).toBe(false)
    expect(route?.inbound.hasPerStopTimes).toBe(false)
    expect(route?.sourceStatus).toBe('user-provided-cetud-reference')
    expect(route?.outbound.waypoints.filter((name) => name === 'En Face Camp Lgi Mbao Près De La Station Total')).toHaveLength(1)
    expect(route?.outbound.waypoints.some((name) => name.includes('(doublon présent dans la source)'))).toBe(true)
  })

  it('conserve la ligne 41 en preuve documentaire sans valider ses terminus', () => {
    const route = getAftuRouteEvidence('41')
    expect(route?.outbound.waypoints).toHaveLength(60)
    expect(route?.inbound.waypoints).toHaveLength(61)
    expect(route?.outbound.genericStopLabels).toBeGreaterThan(0)
    expect(route?.inbound.genericStopLabels).toBeGreaterThan(0)
    expect(route?.sourceStatus).toBe('unverified-terminal-crosswalk')
    expect(route?.validatedByProjectOwner).toBe(false)
  })

  it('conserve les deux sens de la ligne 87 sans transformer les départs théoriques en horaires par arrêt', () => {
    const route = getAftuRouteEvidence('87')
    expect(route?.outbound.waypoints).toHaveLength(68)
    expect(route?.inbound.waypoints).toHaveLength(71)
    expect(route?.outbound.timetableEntries).toBe(0)
    expect(route?.inbound.timetableEntries).toBe(0)
    expect(route?.outbound.hasPerStopTimes).toBe(false)
    expect(route?.inbound.hasPerStopTimes).toBe(false)
    expect(route?.sourceStatus).toBe('user-provided-cetud-reference')
  })

  it('charge les quatre séquences directionnelles AFTU 88 à 91 sans les fusionner', () => {
    const expected = [
      { line: '88', outbound: 78, inbound: 81, origin: 'Terminus 88', returnOrigin: 'Terminus Liberté 5' },
      { line: '89', outbound: 55, inbound: 53, origin: 'Terminus 89', returnOrigin: 'Poste Courant Bargny Près De La Gare Ter' },
      { line: '90', outbound: 82, inbound: 82, origin: 'Terminus 90 (Départ)', returnOrigin: 'Deni Birame Ndao Nord (Départ)' },
      { line: '91', outbound: 70, inbound: 70, origin: 'Losso (Départ)', returnOrigin: 'Chez Lo électricien (Départ)' },
    ]

    for (const item of expected) {
      const route = getAftuRouteEvidence(item.line)
      expect(route?.outbound.waypoints).toHaveLength(item.outbound)
      expect(route?.inbound.waypoints).toHaveLength(item.inbound)
      expect(route?.outbound.waypoints[0]).toBe(item.origin)
      expect(route?.inbound.waypoints[0]).toBe(item.returnOrigin)
      expect(route?.outbound.direction).toBe('outbound')
      expect(route?.inbound.direction).toBe('inbound')
      expect(route?.outbound.timetableEntries).toBe(0)
      expect(route?.inbound.timetableEntries).toBe(0)
    }
  })

  it('marque les séquences 83, 88, 89 et 91 comme validées à 100 % par le responsable du projet', () => {
    for (const line of ['83', '88', '89', '91']) {
      const route = getAftuRouteEvidence(line)
      expect(route?.validatedByProjectOwner).toBe(true)
      expect(route?.outbound.waypoints.length).toBeGreaterThan(0)
      expect(route?.inbound.waypoints.length).toBeGreaterThan(0)
    }
  })

  it('préserve les statuts de validation des séquences 90 et 91', () => {
    expect(getAftuRouteEvidence('90')?.sourceStatus).toBe('user-validated-directional-sequences')
    expect(getAftuRouteEvidence('91')?.sourceStatus).toBe('user-validated-cetud-sequences')
  })

  it('identifie toutes les séquences retour manquantes dans les 28 fiches détaillées chargées', () => {
    const missing = AFTU_ROUTE_EVIDENCE
      .filter((route) => route.inbound.sequenceStatus === 'missing')
      .map((route) => route.line)
    expect(missing).toEqual(['74', '80'])
    const route = getAftuRouteEvidence('74')!
    expect(route.outbound.waypoints).toHaveLength(14); expect(route.outbound.waypoints.at(-1)).toBe('Terminus Cité COCEHAS')
    expect(route.outbound.scheduleInterval).toBeNull(); expect(route.inbound.scheduleInterval).toBeNull()
    expect(route.inbound.waypoints).toEqual([]); expect(route.inbound.sourceUrl).toBeNull()
    expect(AFTU_ROUTE_EVIDENCE.every((route) =>
      route.outbound.sequenceStatus === 'documented' && route.serviceWindow.start === '05:30' && route.serviceWindow.end === '22:00',
    )).toBe(true)
  })

  it('conserve les deux séquences CETUD validées de la ligne 83 et sa fréquence', () => {
    const route = getAftuRouteEvidence('83')
    expect(route?.outbound.waypoints).toHaveLength(93)
    expect(route?.inbound.waypoints).toHaveLength(90)
    expect(route?.outbound.waypoints[0]).toBe('Sonadis près du Jardin En Face Hôtel De Ville (Départ)')
    expect(route?.outbound.waypoints[92]).toBe('Zone De Captage (Terminus)')
    expect(route?.inbound.waypoints[0]).toBe('Zone De Captage (Départ)')
    expect(route?.inbound.waypoints[89]).toBe('Rufisque Ville Devant La Boutique Orange À Coté De La Mairie (Terminus)')
    expect(route?.outbound.waypoints.filter((name) => name === 'Malika Plage Vdn')).toHaveLength(2)
    expect(route?.inbound.waypoints.filter((name) => name === 'Terrain De Football Zone De Captage')).toHaveLength(2)
    expect(route?.outbound.sequenceStatus).toBe('documented')
    expect(route?.inbound.sequenceStatus).toBe('documented')
    expect(route?.outbound.scheduleInterval).toBe('11 min')
    expect(route?.inbound.scheduleInterval).toBe('11 min')
    expect(route?.outbound.hasPerStopTimes).toBe(false)
    expect(route?.inbound.hasPerStopTimes).toBe(false)
    expect(route?.sourceStatus).toBe('user-validated-cetud-sequences')
    expect(route?.serviceWindow).toEqual({ start: '05:30', end: '22:00', source: 'CETUD-network-default' })
  })

  it('conserve les deux séquences et les seuls horaires retour de la fiche 84', () => {
    const route = getAftuRouteEvidence('84')
    expect(route?.outbound.waypoints).toHaveLength(73)
    expect(route?.inbound.waypoints).toHaveLength(73)
    expect(route?.outbound.timetableEntries).toBe(0)
    expect(route?.inbound.timetableEntries).toBe(73)
    expect(route?.outbound.hasPerStopTimes).toBe(false)
    expect(route?.inbound.hasPerStopTimes).toBe(true)
    expect(route?.outbound.scheduleInterval).toBe('14 min')
    expect(route?.outbound.sequenceStatus).toBe('documented')
    expect(route?.inbound.sequenceStatus).toBe('documented')
    expect(route?.serviceWindow).toMatchObject({ start: '05:30', end: '22:00' })
  })

  it('conserve les séquences distinctes de la fiche 85 sans créer des horaires par arrêt', () => {
    const route = getAftuRouteEvidence('85-unverified')
    expect(route?.outbound.waypoints).toHaveLength(89)
    expect(route?.inbound.waypoints).toHaveLength(95)
    expect(route?.outbound.timetableEntries).toBe(0)
    expect(route?.inbound.timetableEntries).toBe(0)
    expect(route?.outbound.scheduleInterval).toContain('10–15 min')
    expect(route?.sourceStatus).toBe('unassigned-route-reference')
    expect(getAftuRouteEvidence('85')).toBeNull()
  })

  it('verrouille les volumes directionnels des lignes AFTU 30 et 66', () => {
    expect(getAftuRouteEvidence('30')?.outbound.waypoints).toHaveLength(77)
    expect(getAftuRouteEvidence('30')?.inbound.waypoints).toHaveLength(74)
    expect(getAftuRouteEvidence('66')?.outbound.waypoints).toHaveLength(77)
    expect(getAftuRouteEvidence('66')?.inbound.waypoints).toHaveLength(77)
  })

  it('signale les repères génériques et les libellés répétés sans les supprimer', () => {
    const route = getAftuRouteEvidence('30')
    expect(route?.outbound.genericStopLabels).toBeGreaterThan(0)
    expect(route?.outbound.waypoints.filter((name) => name === 'Arrêt De Bus').length)
      .toBe(route?.outbound.genericStopLabels)
    expect(route?.outbound.repeatedLabels.length).toBeGreaterThan(0)
  })
})

import { describe, expect, it } from 'vitest'
import { BRT_STOPS, TER_STOPS } from './corridors'
import { boardLinesForNetwork, buildStationBoard, stationShortName } from './stationBoard'
import { nextReferencePassage } from './headways'
import { OFFICIAL_REFERENCE_FREQUENCIES } from './frequencies'

/** Jeudi 8 octobre 2026, 12:00:00 UTC (heure de Dakar, UTC+00 toute l'année). */
const NOW = Date.parse('2026-10-08T12:00:00.000Z')

describe('tableau des créneaux par station et par sens', () => {

  it('refuse de raccorder silencieusement une gare TER non référencée', () => {
    const line = boardLinesForNetwork('ter')[0]
    const incompleteLine = {
      ...line,
      stopIds: [...line.stopIds.slice(0, 3), 'ter-station-non-calibree', ...line.stopIds.slice(3)],
    }
    expect(buildStationBoard(incompleteLine, NOW)).toBeNull()
  })

  it('refuse une gare cartographiée sans durée TER calibrée', () => {
    const line = boardLinesForNetwork('ter')[0]
    // brt-petersen existe dans le référentiel des arrêts, mais n'a aucune
    // durée TER observée : il ne doit pas recevoir artificiellement l'offset 0.
    const uncalibratedLine = { ...line, stopIds: ['ter-dakar', 'brt-petersen'] }
    expect(buildStationBoard(uncalibratedLine, NOW)).toBeNull()
  })

  it('construit une ligne par station du TER, avec les deux sens distincts', () => {
    const line = boardLinesForNetwork('ter')[0]
    const board = buildStationBoard(line, NOW)!
    expect(board).toBeTruthy()
    expect(board.rows).toHaveLength(14)
    expect(board.rows).toHaveLength(TER_STOPS.length)
    expect(board.originStop.id).toBe('ter-dakar')
    expect(board.destinationStop.id).toBe('ter-aibd')

    // Une gare intermédiaire (Colobane) : un créneau par sens, distincts.
    const colobane = board.rows.find((row) => row.stop.id === 'ter-colobane')!
    expect(colobane.outbound).toBeTruthy()
    expect(colobane.inbound).toBeTruthy()
    // Les plages observées sont symétriques, mais chaque sens projette sa
    // grille depuis son propre terminus.
    expect(colobane.offsetFromOriginMin).toBeGreaterThan(0)
    expect(colobane.offsetFromDestinationMin).toBeGreaterThan(0)
    expect(colobane.offsetFromDestinationMin).toBeGreaterThan(colobane.offsetFromOriginMin)
    expect(colobane.offsetFromOriginMin).toBe(3)
    expect(colobane.offsetFromDestinationMin).toBe(53.5)

    // Le créneau aller est projeté depuis Dakar : il suit la grille déclarée.
    expect(colobane.outbound!.headwayMinutes).toBe(8)
    expect(colobane.outbound!.clockLabel).toMatch(/^\d{2}:\d{2}$/)
    expect(colobane.inbound!.headwayMinutes).toBe(8)
  })

  it('projette le créneau aller avec le temps de parcours depuis le terminus', () => {
    const line = boardLinesForNetwork('ter')[0]
    const board = buildStationBoard(line, NOW)!
    // À 12:00 pile, la grille TER (8 min depuis 05:35) place le prochain
    // départ de Dakar à 12:07.
    const dakar = board.rows[0]
    expect(dakar.outbound!.clockLabel).toBe('12:07')
    // Dalifort (4e gare) est atteinte entre 10 et 11 min après Dakar : à 12:00, le
    // départ de grille 11:51 y passe encore, projeté vers 12:01:30. Chaque
    // station affiche bien le prochain passage *chez elle*.
    const dalifort = board.rows.find((row) => row.stop.id === 'ter-dalifort')!
    expect(dalifort.offsetFromOriginMin).toBe(10.5)
    expect(dalifort.offsetFromOriginMin).toBeGreaterThan(dakar.offsetFromOriginMin)
    expect(dalifort.outbound!.clockLabel).toBe('12:01')
    expect(dalifort.outbound!.minutes).toBe(2)
    // Le créneau aller est bien porté par la grille déclarée du terminus.
    expect(dalifort.outbound!.headwayMinutes).toBe(8)
  })

  it('applique la cadence propre à chaque segment TER, dans les deux sens', () => {
    const board = buildStationBoard(boardLinesForNetwork('ter')[0], NOW)!
    const colobane = board.rows.find((row) => row.stop.id === 'ter-colobane')!
    const diamniadio = board.rows.find((row) => row.stop.id === 'ter-diamniadio')!
    const aibd = board.rows.find((row) => row.stop.id === 'ter-aibd')!
    expect(colobane.outbound!.headwayMinutes).toBe(8)
    expect(colobane.inbound!.headwayMinutes).toBe(8)
    expect(diamniadio.outbound!.headwayMinutes).toBe(8)
    expect(diamniadio.inbound!.headwayMinutes).toBe(8)
    expect(diamniadio.outboundAirport!.headwayMinutes).toBe(24)
    expect(diamniadio.inboundAirport!.headwayMinutes).toBe(24)
    // La grille de l'extension est ancrée à Diamniadio, indépendamment
    // du temps de parcours Dakar → Diamniadio du tronc commun.
    expect(diamniadio.outboundAirport!.nextDepartureAt).toBe(
      nextReferencePassage(
        OFFICIAL_REFERENCE_FREQUENCIES.ter.filter((frequency) => frequency.routeSegment === 'DIAMNIADIO_AIBD'),
        NOW,
        0,
      )!.nextDepartureAt,
    )
    expect(aibd.inbound!.headwayMinutes).toBe(24)
    expect(aibd.outbound!.headwayMinutes).toBe(24)
    expect(aibd.outbound!.nextDepartureAt).toBe(
      nextReferencePassage(
        OFFICIAL_REFERENCE_FREQUENCIES.ter.filter((frequency) => frequency.routeSegment === 'DIAMNIADIO_AIBD'),
        NOW,
        12,
      )!.nextDepartureAt,
    )
  })


  it('propage les missions depuis leur terminus et conserve la phase 1 train sur 3 à Diamniadio', () => {
    const board = buildStationBoard(
      boardLinesForNetwork('ter')[0],
      Date.parse('2026-10-08T13:44:00.000Z'),
    )!
    const diamniadio = board.rows.find((row) => row.stop.id === 'ter-diamniadio')!
    const aibd = board.rows.find((row) => row.stop.id === 'ter-aibd')!
    expect(diamniadio.outbound!.headwayMinutes).toBe(8)
    expect(diamniadio.outboundAirport!.headwayMinutes).toBe(24)
    expect(diamniadio.outboundAirport!.nextDepartureAt).toBe(
      nextReferencePassage(
        OFFICIAL_REFERENCE_FREQUENCIES.ter.filter((frequency) => frequency.routeSegment === 'DIAMNIADIO_AIBD'),
        Date.parse('2026-10-08T13:44:00.000Z'),
        0,
      )!.nextDepartureAt,
    )
    expect(aibd.inbound!.headwayMinutes).toBe(24)
    expect(aibd.inbound!.nextDepartureAt).toBe(
      nextReferencePassage(
        OFFICIAL_REFERENCE_FREQUENCIES.ter.filter((frequency) => frequency.routeSegment === 'DIAMNIADIO_AIBD'),
        Date.parse('2026-10-08T13:44:00.000Z'),
        0,
      )!.nextDepartureAt,
    )
  })

  it('ancre le retour tous trains à Diamniadio et propage vers Dakar', () => {
    const now = Date.parse('2026-10-08T13:44:00.000Z')
    const board = buildStationBoard(boardLinesForNetwork('ter')[0], now)!
    const diamniadio = board.rows.find((row) => row.stop.id === 'ter-diamniadio')!
    const pnr = board.rows.find((row) => row.stop.id === 'ter-pnr')!
    expect(diamniadio.inbound!.headwayMinutes).toBe(8)
    expect(diamniadio.inbound!.nextDepartureAt).toBe(
      nextReferencePassage(
        OFFICIAL_REFERENCE_FREQUENCIES.ter.filter((frequency) => frequency.routeSegment === 'DAKAR_DIAMNIADIO'),
        now,
        0,
      )!.nextDepartureAt,
    )
    expect(pnr.inbound!.headwayMinutes).toBe(8)
    expect(pnr.inbound!.nextDepartureAt).toBe(
      nextReferencePassage(
        OFFICIAL_REFERENCE_FREQUENCIES.ter.filter((frequency) => frequency.routeSegment === 'DAKAR_DIAMNIADIO'),
        now,
        12.5,
      )!.nextDepartureAt,
    )
    expect(diamniadio.inboundAirport!.headwayMinutes).toBe(24)
  })

  it('calcule le compte à rebours de chaque gare à partir du départ de mission propagé', () => {
    const now = Date.parse('2026-10-08T13:44:00.000Z')
    const board = buildStationBoard(boardLinesForNetwork('ter')[0], now)!
    const pnr = board.rows.find((row) => row.stop.id === 'ter-pnr')!
    const rufisque = board.rows.find((row) => row.stop.id === 'ter-rufisque')!
    const bargny = board.rows.find((row) => row.stop.id === 'ter-bargny')!
    // Deux trains différents peuvent légitimement passer à la même minute :
    // le train attendu à PNR n'est pas nécessairement celui attendu à Bargny.
    expect(pnr.outbound!.nextDepartureAt).toBe('2026-10-08T13:51:00.000Z')
    expect(rufisque.outbound!.nextDepartureAt).toBe('2026-10-08T13:45:30.000Z')
    expect(bargny.outbound!.nextDepartureAt).toBe('2026-10-08T13:51:00.000Z')
  })

  it('couvre les 14 gares TER dans les deux sens avec des offsets strictement cohérents', () => {
    const board = buildStationBoard(
      boardLinesForNetwork('ter')[0],
      Date.parse('2026-11-20T14:29:00.000Z'),
    )!

    expect(board.rows.map((row) => row.stop.id)).toEqual(TER_STOPS.map((stop) => stop.id))
    expect(board.rows).toHaveLength(14)

    // Les temps cumulés doivent progresser sans inversion de gare, dans les
    // deux sens. Les prochains créneaux peuvent toutefois appartenir à des
    // trains différents : on vérifie les offsets, pas l'ordre des minutes.
    for (let index = 1; index < board.rows.length; index += 1) {
      expect(board.rows[index].offsetFromOriginMin)
        .toBeGreaterThan(board.rows[index - 1].offsetFromOriginMin)
      expect(board.rows[index].offsetFromDestinationMin)
        .toBeLessThan(board.rows[index - 1].offsetFromDestinationMin)
    }

    // Tronc commun : 8 min dans les deux sens jusqu'à Diamniadio.
    for (const row of board.rows.slice(1, 12)) {
      expect(row.outbound?.headwayMinutes).toBe(8)
      expect(row.inbound?.headwayMinutes).toBe(8)
    }

    // L'extension aéroport reste séparée : 24 min à Diamniadio et au-delà.
    const diamniadio = board.rows[12]
    expect(diamniadio.outboundAirport?.headwayMinutes).toBe(24)
    expect(diamniadio.inboundAirport?.headwayMinutes).toBe(24)
    for (const row of board.rows.slice(13)) {
      expect(row.outbound?.headwayMinutes).toBe(24)
      expect(row.inbound?.headwayMinutes).toBe(24)
    }
  })

  it('conserve à Diamniadio les deux prochains passages retour distincts (tronc et mission AIBD)', () => {
    const board = buildStationBoard(
      boardLinesForNetwork('ter')[0],
      Date.parse('2026-11-20T14:29:00.000Z'),
    )!
    const diamniadio = board.rows.find((row) => row.stop.id === 'ter-diamniadio')!

    expect(diamniadio.inbound?.headwayMinutes).toBe(8)
    expect(diamniadio.inboundAirport?.headwayMinutes).toBe(24)
    expect(diamniadio.inboundAirport).not.toBeNull()
    // À 14:29 à Dakar, la mission partie d'AIBD à 14:23 atteint
    // Diamniadio à 14:35 ; le départ suivant d'AIBD est à 14:47.
    expect(diamniadio.inboundAirport!.clockLabel).toBe('14:35')
    expect(diamniadio.inboundAirport!.minutes).toBe(6)
    const aibd = board.rows.find((row) => row.stop.id === 'ter-aibd')!
    expect(aibd.inbound!.clockLabel).toBe('14:47')
    expect(aibd.inbound!.minutes).toBe(18)
    expect(Date.parse(diamniadio.inboundAirport!.nextDepartureAt))
      .toBeGreaterThan(Date.parse('2026-11-20T14:29:00.000Z'))
  })

  it('ne calcule aucun passage BRT sans grille officielle vérifiée', () => {
    const board = buildStationBoard(boardLinesForNetwork('brt')[0], NOW)!
    expect(board.rows).toHaveLength(BRT_STOPS.length)
    for (const row of board.rows) {
      expect(row.outbound).toBeNull()
      expect(row.inbound).toBeNull()
    }
  })

  it('ne transforme pas la liste de stations BRT en horaires aller-retour calculés', () => {
    const board = buildStationBoard(boardLinesForNetwork('brt')[0], NOW)!
    expect(board.rows.map((row) => row.stop.id)).toEqual(BRT_STOPS.map((stop) => stop.id))
    expect(board.rows.every((row) => row.outbound === null && row.inbound === null)).toBe(true)
  })

  it('ne calcule pas de passages BRT intermédiaires sans grille validée', () => {
    const board = buildStationBoard(boardLinesForNetwork('brt')[0], NOW)!
    expect(board.rows).toHaveLength(BRT_STOPS.length)
    expect(board.rows.every((row) => row.outbound === null && row.inbound === null)).toBe(true)
  })

  it('reste honnête : DDD et AFTU / TATA affichent leurs lignes de référence en pointillés légers', () => {
    // Après ajustement visuel : TER/BRT en tracés continus, DDD/AFTU/TATA en pointillés légers + pastilles
    expect(boardLinesForNetwork('ter')).toHaveLength(1)
    expect(boardLinesForNetwork('brt')).toHaveLength(1)
    expect(boardLinesForNetwork('ddd').length).toBeGreaterThanOrEqual(1)
    expect(boardLinesForNetwork('aftu_tata').length).toBeGreaterThanOrEqual(1)
    // Les fréquences DDD/AFTU/TATA restent non publiées (UNKNOWN) : pas de prochain passage temps réel
    for (const id of ['ddd', 'aftu_tata'] as const) {
      for (const line of boardLinesForNetwork(id)) {
        expect(line.officialFrequencies).toEqual([])
      }
    }
  })

  it('utilise un libellé court pour les en-têtes de sens', () => {
    expect(stationShortName(BRT_STOPS[0])).toBe('Petersen')
    expect(stationShortName(BRT_STOPS[BRT_STOPS.length - 1])).toBe('Guédiawaye')
    // Sans libellé court déclaré, le nom complet reste la référence.
    expect(stationShortName(TER_STOPS[0])).toBe('Dakar')
  })
})

describe('tableau des créneaux après la fermeture du service', () => {
  it('ne déduit aucun état de service BRT d’une amplitude non vérifiée', () => {
    const line = boardLinesForNetwork('brt')[0]
    for (const timestamp of [Date.parse('2026-10-08T05:30:00.000Z'), Date.parse('2026-10-08T12:00:00.000Z'), Date.parse('2026-10-08T22:30:00.000Z')]) {
      const board = buildStationBoard(line, timestamp)!
      expect(board.rows.every((row) => row.outbound === null && row.inbound === null)).toBe(true)
    }
  })
})

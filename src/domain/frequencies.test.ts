import { describe, expect, it } from 'vitest'
import {
  FREQUENCY_SOURCES,
  NETWORK_REFERENCE_DATA,
  OFFICIAL_FREQUENCY_VARIANTS,
  OFFICIAL_REFERENCE_FREQUENCIES,
  formatVerificationDate,
  type OfficialFrequency,
} from './frequencies'

describe('références officielles de fréquence', () => {
  it('publie la fréquence BRT confirmée du lundi au samedi et conserve le conflit du dimanche', () => {
    const [brt] = OFFICIAL_REFERENCE_FREQUENCIES.brt
    expect(brt).toMatchObject({
      status: 'SCHEDULED',
      headwayMinutes: 6,
      serviceStart: '06:00',
      serviceEnd: '21:00',
      source: {
        authority: 'CETUD',
        sourceUrl: 'https://www.sunubrt.sn/brt-1-omnibus/',
        verifiedAt: '2026-12-13',
        verificationStatus: 'VERIFIED_OFFICIAL',
      },
    })
    expect(brt.days).toEqual(['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'])
    expect(brt.excludesPublicHolidays).toBe(true)
    expect(OFFICIAL_REFERENCE_FREQUENCIES.brt.slice(1).map((frequency) => [frequency.headwayMinutes, frequency.serviceStart, frequency.serviceEnd])).toEqual([
      [10, '06:00', '11:00'],
      [7, '11:00', '21:00'],
    ])
    expect(OFFICIAL_REFERENCE_FREQUENCIES.brt.slice(1).every((frequency) => frequency.appliesToPublicHolidays)).toBe(true)
    expect(NETWORK_REFERENCE_DATA.brt).toMatchObject({
      frequencyStatus: 'SCHEDULED',
      frequencyLabel: '6 min lun.–sam. · 10 min (06–11) / 7 min (11–21) dimanches et jours fériés',
      serviceWindow: '06:00–21:00 · tous les jours',
      stationCount: 21,
    })
  })

  it('applique la grille TER officielle Dakar–Diamniadio et conserve la référence AIBD distincte', () => {
    const [weekdayTrunk, weekdayEvening, weekdayAirport, sundayTrunk, sundayAirport] = OFFICIAL_REFERENCE_FREQUENCIES.ter
    expect([weekdayTrunk.headwayMinutes, weekdayEvening.headwayMinutes, weekdayAirport.headwayMinutes, sundayTrunk.headwayMinutes, sundayAirport.headwayMinutes]).toEqual([8, 20, 24, 20, 30])
    expect([weekdayTrunk.serviceStart, weekdayTrunk.serviceEnd]).toEqual(['05:30', '21:00'])
    expect([weekdayEvening.serviceStart, weekdayEvening.serviceEnd]).toEqual(['21:00', '22:00'])
    expect([weekdayAirport.serviceStart, weekdayAirport.serviceEnd]).toEqual(['05:35', '22:00'])
    expect([sundayTrunk.serviceStart, sundayTrunk.serviceEnd]).toEqual(['06:30', '22:00'])
    expect([sundayAirport.serviceStart, sundayAirport.serviceEnd]).toEqual(['06:17', '22:00'])
    expect(weekdayTrunk.routeSegment).toBe('DAKAR_DIAMNIADIO')
    expect(weekdayEvening.routeSegment).toBe('DAKAR_DIAMNIADIO')
    expect(weekdayAirport.routeSegment).toBe('DIAMNIADIO_AIBD')
    expect(sundayTrunk.routeSegment).toBe('DAKAR_DIAMNIADIO')
    expect(sundayAirport.routeSegment).toBe('DIAMNIADIO_AIBD')
    expect(weekdayTrunk.days).toEqual(['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'])
    expect(sundayAirport.days).toEqual(['SUN'])
    expect(sundayAirport.appliesToPublicHolidays).toBe(true)
    expect(weekdayTrunk.excludesPublicHolidays).toBe(true)
    expect(weekdayTrunk.validityPeriod).toEqual({ validFrom: '2026-09-28', validUntil: null })
    expect(weekdayAirport.validityPeriod).toEqual({ validFrom: '2026-09-28', validUntil: null })
    expect(weekdayTrunk.status).toBe('SCHEDULED')
    expect(weekdayTrunk.source).toMatchObject({
      authority: 'TER_DAKAR',
      sourceUrl: 'https://aps.sn/train-express-regional-la-phase-diamniadio-aibd-inauguree-un-investissement-de-plus-de-300-milliards-fcfa/',
      publishedAt: '2026-09-28',
      verifiedAt: '2026-12-15',
      verificationStatus: 'VERIFIED_OFFICIAL',
    })
    expect(NETWORK_REFERENCE_DATA.ter).toMatchObject({
      coverage: 'Dakar ↔ AIBD via Diamniadio',
      stationCount: 14,
      frequencyLabel: '8 min Dakar–Diamniadio (05:30–21:00) · 20 min en soirée · 20 min dimanches et jours fériés · 24 min Diamniadio–AIBD en semaine',
    })
  })

  it('keeps DDD and AFTU fleet counts separate from unavailable line frequencies', () => {
    expect(NETWORK_REFERENCE_DATA.ddd).toMatchObject({
      lineCount: 38,
      vehicleCount: 400,
      serviceStart: '05:30',
      serviceEnd: '21:00',
      serviceWindow: '05:30–21:00 · amplitude réseau (départs publiés par terminus pour la ligne 01)',
      sourceAuthority: 'DDD',
      frequencyStatus: 'UNKNOWN',
      frequencyLabel: 'Fréquences non publiées ligne par ligne',
      officialFrequencies: [],
    })
    expect(NETWORK_REFERENCE_DATA.aftu_tata).toMatchObject({
      lineCount: 72,
      vehicleCount: 2300,
      gieCount: 14,
      serviceStart: '05:30',
      serviceEnd: '22:00',
      displayServiceEnd: '22:50',
      sourceAuthority: 'CETUD',
      frequencyStatus: 'UNKNOWN',
      frequencyLabel: 'Intervalle moyen partagé : 11,6 min · créneau projeté : 12 min',
      officialFrequencies: [],
    })
    expect(NETWORK_REFERENCE_DATA.aftu_tata.lineCount).not.toBe(71)
    expect(NETWORK_REFERENCE_DATA.ddd.source).toMatchObject({ authority: 'DDD', sourceUrl: 'https://demdikk.sn/', verifiedAt: '2026-12-07', verificationStatus: 'VERIFIED_OFFICIAL' })
    expect(NETWORK_REFERENCE_DATA.aftu_tata.source).toMatchObject({ authority: 'CETUD', sourceUrl: 'https://cetud.sn/reseaux-de-transport/aftu/', verifiedAt: '2026-12-07', verificationStatus: 'VERIFIED_OFFICIAL' })
      })

  it('publie une seule identité publique AFTU', () => {
    expect(NETWORK_REFERENCE_DATA.aftu_tata).toMatchObject({
      id: 'aftu_tata',
      label: 'AFTU',
      shortName: 'AFTU',
      operator: 'AFTU',
      coverage: 'Réseau de minibus AFTU',
      lineCount: 72,
      vehicleCount: 2300,
      frequencyStatus: 'UNKNOWN',
      serviceStart: '05:30',
      serviceEnd: '22:00',
      displayServiceEnd: '22:50',
    })
  })

  it('uses only source URLs already recorded in the repository', () => {
    expect(FREQUENCY_SOURCES.brt.sourceUrl).toBe('https://www.sunubrt.sn/brt-1-omnibus/')
    expect(FREQUENCY_SOURCES.brt).toMatchObject({ verifiedAt: '2026-12-13', verificationStatus: 'VERIFIED_OFFICIAL' })
    expect(FREQUENCY_SOURCES.ter.sourceUrl).toBe('https://www.terdakar.sn/news/choisissez-le-ter-pour-vos-deplacements-entre-dakar-et-aibd/')
    expect(FREQUENCY_SOURCES.terPhase2.sourceUrl).toContain('aps.sn/train-express-regional')
    expect(FREQUENCY_SOURCES.cetud.sourceUrl).toBe('https://cetud.sn')
    for (const source of [FREQUENCY_SOURCES.cetud]) {
      expect(source.sourceUrl).toMatch(/^https:\/\//)
      expect(source.verifiedAt).toBeNull()
      expect(source.verificationStatus).toBe('UNVERIFIED_IN_REPOSITORY')
    }
    expect(FREQUENCY_SOURCES.terPhase2).toMatchObject({
      publishedAt: '2026-09-28',
      verifiedAt: '2026-12-15',
      verificationStatus: 'VERIFIED_OFFICIAL',
    })
  })

  it('can store an exceptional TER variant without replacing the permanent reference', () => {
    const permanent = OFFICIAL_REFERENCE_FREQUENCIES.ter[0]
    const exceptional: OfficialFrequency = {
      ...permanent,
      headwayMinutes: 5,
      serviceVariant: {
        type: 'EXCEPTIONAL',
        validFrom: '2026-12-01T00:00:00Z',
        validUntil: '2026-12-02T00:00:00Z',
      },
    }
    expect(permanent.headwayMinutes).toBe(8)
    expect(exceptional.headwayMinutes).toBe(5)
    expect(exceptional.serviceVariant?.type).toBe('EXCEPTIONAL')
    // Aucun renfort (dont 3 min sur le BRT) n'est affirmé sans source vérifiée.
    expect(OFFICIAL_FREQUENCY_VARIANTS).toEqual([])
  })

  it('does not invent an online verification date', () => {
    expect(formatVerificationDate(null)).toBe('non vérifiée en ligne')
    expect(formatVerificationDate('2026-10-08')).toBe('08/10/2026')
    expect(formatVerificationDate('date inconnue')).toBe('date inconnue')
  })
})

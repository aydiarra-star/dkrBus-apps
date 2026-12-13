import { OFFICIAL_REFERENCE_FREQUENCIES, type ServiceDay } from '../domain/frequencies'
import type { FrequencyWindow, Service } from './model'

const weekdays: readonly ServiceDay[] = ['SUN','MON','TUE','WED','THU','FRI','SAT']
const seconds = (hhmm: string) => { const [h, m] = hhmm.split(':').map(Number); return 3600 * h + 60 * m }
export const phaseOneService: Service = {
  kind: 'frequency', source: 'Grille TER du dépôt · segment Dakar–Diamniadio uniquement',
  windows: OFFICIAL_REFERENCE_FREQUENCIES.ter.filter(f => f.routeSegment === 'DAKAR_DIAMNIADIO').map(f => ({
    start: seconds(f.serviceStart), end: seconds(f.serviceEnd), every: f.headwayMinutes * 60,
    weekdays: f.days.map(d => weekdays.indexOf(d)), holidays: f.appliesToPublicHolidays ? 'include' : f.excludesPublicHolidays ? 'exclude' : 'as-weekday',
  })),
}
// B1 reprend la grille détaillée publiée par l'opérateur. Le guide général
// annonce une cadence dominicale différente : la divergence est documentée
// dans frequencies.ts et la fiche détaillée B1 sert ici de référence de calcul.
const weekday: FrequencyWindow = { start: 6 * 3600, end: 21 * 3600, every: 360, weekdays: [1,2,3,4,5,6], holidays: 'exclude' }
export function brtService(line: 'B1' | 'B2'): Service {
  const windows: FrequencyWindow[] = line === 'B2'
    ? [weekday]
    : OFFICIAL_REFERENCE_FREQUENCIES.brt.map(frequency => ({
      start: seconds(frequency.serviceStart),
      end: seconds(frequency.serviceEnd),
      every: frequency.headwayMinutes * 60,
      weekdays: frequency.days.map(day => weekdays.indexOf(day)),
      holidays: frequency.appliesToPublicHolidays ? 'include' : frequency.excludesPublicHolidays ? 'exclude' : 'as-weekday',
    }))
  return { kind: 'frequency', source: `Fiche opérateur ${line} · SunuBRT`, windows }
}

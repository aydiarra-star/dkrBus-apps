export type Direction = 'outbound' | 'inbound'
export type Departure = { label: string; minutes: number; timestamp: number; serviceActive: boolean }

export const WEEKEND = [0, 6]

/** Provenance interne des grilles : aucune source n'est exposée dans l'interface passager. */
export const MARITIME_SCHEDULE_EVIDENCE = {
  F1: {
    status: 'VERIFIED' as const,
    authority: 'Port Autonome de Dakar',
    sourceUrl: 'https://www.portdakar.sn/nos-services/trafic-passager/dakar-goree',
    verifiedAt: '2026-12-12',
  },
  F2: { status: 'UNKNOWN' as const, authority: null, sourceUrl: null, verifiedAt: null },
  F3: { status: 'UNKNOWN' as const, authority: null, sourceUrl: null, verifiedAt: null },
  F4: { status: 'UNKNOWN' as const, authority: null, sourceUrl: null, verifiedAt: null },
  COSAMA: {
    status: 'VERIFIED' as const,
    authority: 'COSAMA (horaires) + BATOBI (calendrier de billetterie)',
    sourceUrl: 'https://www.cosama.sn/horaire_voyage.php',
    bookingUrl: 'https://batobi.sn/',
    verifiedAt: '2026-12-18',
  },
} as const
const F1_DAKAR_WEEKDAY = ['06:15', '07:30', '10:00', '11:00', '12:30', '14:30', '16:00', '17:00', '18:30', '20:00', '22:30']
const F1_GOREE_WEEKDAY = ['06:45', '08:00', '10:30', '12:00', '14:00', '15:00', '16:30', '18:00', '19:00', '20:30', '23:00']
const F1_DAKAR_SUNDAY = ['07:00', '09:00', '10:00', '12:00', '14:00', '16:00', '17:00', '18:30', '19:30', '20:30', '22:30']
const F1_GOREE_SUNDAY = ['07:30', '09:30', '10:30', '12:30', '14:30', '16:30', '17:30', '19:00', '20:00', '21:00', '23:00']

function dakarParts(timestamp: number) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Dakar', year: 'numeric', month: '2-digit', day: '2-digit',
    weekday: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
  }).formatToParts(timestamp)
  const value = (type: string) => parts.find((part) => part.type === type)?.value ?? '0'
  return {
    year: Number(value('year')), month: Number(value('month')), day: Number(value('day')),
    weekday: ({ Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 } as Record<string, number>)[value('weekday')] ?? 0,
    hour: Number(value('hour')), minute: Number(value('minute')), second: Number(value('second')),
  }
}

function timeOnDakarDate(year: number, month: number, day: number, time: string) {
  const [hour, minute] = time.split(':').map(Number)
  // Dakar is UTC+0; constructing UTC avoids using the phone's local timezone.
  return Date.UTC(year, month - 1, day, hour, minute)
}

export function nextIntervalDeparture(
  now: number,
  start: string | ((weekday: number) => string),
  end: string | ((weekday: number) => string),
  interval: number | ((weekday: number) => number),
): Departure | null {
  const today = dakarParts(now)
  for (let offset = 0; offset < 8; offset += 1) {
    const date = new Date(Date.UTC(today.year, today.month - 1, today.day + offset))
    const weekday = date.getUTCDay()
    const startTime = typeof start === 'function' ? start(weekday) : start
    const endTime = typeof end === 'function' ? end(weekday) : end
    const first = timeOnDakarDate(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate(), startTime)
    const last = timeOnDakarDate(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate(), endTime)
    const intervalMinutes = typeof interval === 'function' ? interval(weekday) : interval
    const candidate = Math.max(first, now <= first ? first : first + Math.ceil((now - first) / (intervalMinutes * 60_000)) * intervalMinutes * 60_000)
    if (candidate <= last && candidate >= now) {
      const seconds = Math.max(0, Math.floor((candidate - now) / 1000))
      return { label: weekday === 0 || weekday === 6 ? 'Week-end' : 'Semaine', timestamp: candidate, minutes: seconds / 60, serviceActive: now >= first && now <= last }
    }
  }
  return null
}

export function nextF1Departure(now: number, direction: Direction): Departure | null {
  const today = dakarParts(now)
  for (let offset = 0; offset < 8; offset += 1) {
    const date = new Date(Date.UTC(today.year, today.month - 1, today.day + offset))
    const weekday = date.getUTCDay()
    const isSunday = weekday === 0
    const times = isSunday
      ? (direction === 'outbound' ? F1_GOREE_SUNDAY : F1_DAKAR_SUNDAY)
      : (direction === 'outbound' ? F1_GOREE_WEEKDAY : F1_DAKAR_WEEKDAY)
    const usable = weekday === 6 && direction === 'outbound'
      ? times.filter((time) => time !== '18:00')
      : weekday === 6 && direction === 'inbound'
        ? times.filter((time) => time !== '17:00')
        : times
    const candidates = usable.map((time) => timeOnDakarDate(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate(), time))

    // Special overnight rotations published by the Port Autonome de Dakar:
    // Friday 23:30 Dakar -> Saturday 00:00 Gorée; Saturday 00:45 Dakar -> 01:15 Gorée.
    if (weekday === 5 && direction === 'inbound') candidates.push(timeOnDakarDate(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate(), '23:30'))
    if (weekday === 6 && direction === 'outbound') {
      candidates.push(timeOnDakarDate(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate(), '00:00'))
      candidates.push(timeOnDakarDate(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate(), '01:15'))
    }
    if (weekday === 6 && direction === 'inbound') candidates.push(timeOnDakarDate(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate(), '00:45'))

    // Sunday and the eve of public holidays: 23:30 from Dakar, 00:00 from Gorée next day.
    if (weekday === 0 && direction === 'inbound') candidates.push(timeOnDakarDate(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate(), '23:30'))
    if (weekday === 1 && direction === 'outbound') candidates.push(timeOnDakarDate(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate(), '00:00'))

    const candidate = candidates.filter((time) => time >= now).sort((a, b) => a - b)[0]
    if (candidate !== undefined) {
      const firstToday = offset === 0 ? Math.min(...candidates) : Infinity
      const lastToday = offset === 0 ? Math.max(...candidates) : -Infinity
      return { label: isSunday ? 'Dimanche / jour férié' : 'Semaine', timestamp: candidate, minutes: Math.max(0, (candidate - now) / 60_000), serviceActive: offset === 0 && now >= firstToday && now <= lastToday }
    }
  }
  return null
}

/**
 * Horaires COSAMA publiés. Les rotations Aguène sont complémentaires et
 * restent identifiées comme telles ; aucune rotation Diambogne n'est créée
 * lorsque la grille officielle indique NA.
 */
export function nextCosamaDeparture(now: number, direction?: Direction): Departure | null {
  const today = dakarParts(now)
  const candidates: Departure[] = []
  const rotations: Array<{ weekday: number; time: string; direction: Direction; vessel: string; arrival: string; complementary: boolean }> = [
    { weekday: 2, time: '20:00', direction: 'outbound', vessel: 'Aline Sitoé Diatta', arrival: 'mercredi vers 11 h', complementary: false },
    { weekday: 5, time: '20:00', direction: 'outbound', vessel: 'Aline Sitoé Diatta', arrival: 'samedi vers 11 h', complementary: false },
    { weekday: 4, time: '13:00', direction: 'inbound', vessel: 'Aline Sitoé Diatta', arrival: 'vendredi vers 6 h', complementary: false },
    { weekday: 0, time: '13:00', direction: 'inbound', vessel: 'Aline Sitoé Diatta', arrival: 'lundi vers 6 h', complementary: false },
    { weekday: 4, time: '20:00', direction: 'outbound', vessel: 'Aguène', arrival: 'vendredi vers 10 h', complementary: true },
    { weekday: 5, time: '13:00', direction: 'inbound', vessel: 'Aguène', arrival: 'samedi vers 6 h', complementary: true },
  ]
  for (let offset = 0; offset < 8; offset += 1) {
    const date = new Date(Date.UTC(today.year, today.month - 1, today.day + offset))
    const weekday = date.getUTCDay()
    for (const rotation of rotations) {
      if (rotation.weekday !== weekday || (direction && rotation.direction !== direction)) continue
      const timestamp = timeOnDakarDate(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate(), rotation.time)
      if (timestamp < now) continue
      candidates.push({
        label: `${rotation.vessel}${rotation.complementary ? ' · rotation complémentaire' : ''} · arrivée ${rotation.arrival}`,
        timestamp,
        minutes: Math.max(0, (timestamp - now) / 60_000),
        serviceActive: false,
      })
    }
  }
  return candidates.sort((a, b) => a.timestamp - b.timestamp)[0] ?? null
}

export function isMaritimeServiceFinished(now: number) {
  const today = dakarParts(now)
  const nextDeparture = nextF1Departure(now, 'outbound')
  if (!nextDeparture) return false
  const nextDay = dakarParts(nextDeparture.timestamp)
  const isNextDay = nextDay.year !== today.year || nextDay.month !== today.month || nextDay.day !== today.day
  return isNextDay && (today.hour * 60 + today.minute) > 23 * 60
}

export function countdownLabel(departure: Departure | null, now: number) {
  if (!departure) return 'Départ non publié'
  const minutes = Math.max(1, Math.ceil((departure.timestamp - now) / 60_000))
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (hours > 0) return rest > 0 ? `${hours} h ${String(rest).padStart(2, '0')} min` : `${hours} h`
  return `${minutes} min`
}


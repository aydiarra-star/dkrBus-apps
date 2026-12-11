/** Display only. Origin slots are compiled once per direction and service day;
 * looking up an occurrence (including repeated names) is a binary search.
 * All arithmetic is in integer milliseconds, Dakar = UTC throughout. */
export const MINUTE = 60_000
export const DAY_MS = 1440 * MINUTE
export const midnight = (ms: number) => Math.floor(ms / DAY_MS) * DAY_MS

export function clockMinutes(value: string): number | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value)
  return match ? Number(match[1]) * 60 + Number(match[2]) : null
}

export interface OriginWindow { start: string; end: string; every: number; includePublishedLast?: boolean }
export interface DirectionPassagePlan {
  firstDeparture: string; lastDeparture: string; headwayMinutes: number
  cumulativeMinutesByStop: readonly number[]
}

export function validOffsets(values: readonly number[], count: number): boolean {
  return count > 0 && values.length === count && values[0] === 0 && values.every((v, i) =>
    Number.isSafeInteger(v) && v >= 0 && v < DAY_MS && (!i || v >= values[i - 1]))
}

export function originSlots(window: OriginWindow, day: number): number[] {
  const first = clockMinutes(window.start), step = Math.round(window.every * MINUTE)
  // 24:00 is a service-day end, never a start time on the following day.
  const last = window.end === '24:00' ? 1440 : clockMinutes(window.end)
  if (!Number.isSafeInteger(day) || midnight(day) !== day || first === null || last === null || last < first ||
      !Number.isSafeInteger(step) || step < 1000) return []
  const slots: number[] = [], end = day + last * MINUTE
  for (let t = day + first * MINUTE; t <= end; t += step) slots.push(t)
  // An end-of-window is not an extra bus. Only an independently published
  // last departure (e.g. DDD 1 at Leclerc) permits an off-grid final slot.
  if (window.includePublishedLast && slots.at(-1) !== end) slots.push(end)
  return slots
}

export function nextOccurrence(slots: readonly number[], offsetMs: number, now: number): number | null {
  if (!Number.isFinite(now) || !Number.isSafeInteger(offsetMs) || offsetMs < 0) return null
  let lo = 0, hi = slots.length
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2)
    if (slots[mid] + offsetMs <= now) lo = mid + 1
    else hi = mid
  }
  return lo < slots.length ? slots[lo] + offsetMs : null
}

export function nextStopPassageCountdown(plan: DirectionPassagePlan | null | undefined, index: number, now = new Date()): number | null {
  if (!plan || !Number.isFinite(now.getTime()) || !Number.isInteger(index) || index < 0 || index >= plan.cumulativeMinutesByStop.length) return null
  const offsets = plan.cumulativeMinutesByStop.map(m => Math.round(m * MINUTE))
  if (!validOffsets(offsets, offsets.length)) return null
  const slots = originSlots({ start: plan.firstDeparture, end: plan.lastDeparture, every: plan.headwayMinutes }, midnight(now.getTime()))
  const next = nextOccurrence(slots, offsets[index], now.getTime())
  return next === null ? null : Math.ceil((next - now.getTime()) / MINUTE)
}


/**
 * Compte à rebours à partir d'une grille horaire réelle :
 * une ligne par départ et une colonne par arrêt, dans l'ordre du sens.
 * Contrairement au calcul par fréquence, cette fonction respecte les
 * intervalles irréguliers et les heures propres à chaque arrêt.
 */
export function nextTimetableStopPassageCountdown(
  timetableByDeparture: readonly (readonly string[])[] | null | undefined,
  stopIndex: number,
  now: Date = new Date(),
): number | null {
  const rows = timetableByDeparture
  if (!rows || !isValidStopPassageTimetable(rows) ||
      !Number.isInteger(stopIndex) || stopIndex < 0 ||
      !(now instanceof Date) || !Number.isFinite(now.getTime())) return null

  const parseClock = (value: string): number | null => {
    const match = /^(\d{2}):(\d{2})$/.exec(value)
    if (!match) return null
    const hours = Number(match[1])
    const minutes = Number(match[2])
    return hours <= 23 && minutes <= 59 ? hours * 60 + minutes : null
  }

  const current = now.getUTCHours() * 60 + now.getUTCMinutes() + now.getUTCSeconds() / 60
  let nextPassage: number | null = null
  let expectedStopCount: number | null = null
  let previousPassage = -1

  for (const row of rows) {
    if (!Array.isArray(row) || row.length === 0 ||
        (expectedStopCount !== null && row.length !== expectedStopCount) ||
        stopIndex >= row.length) return null
    expectedStopCount = row.length
    const passage = parseClock(row[stopIndex])
    if (passage === null || passage < previousPassage) return null
    previousPassage = passage
    if (passage >= current && (nextPassage === null || passage < nextPassage)) {
      nextPassage = passage
    }
  }

  return nextPassage === null ? null : Math.max(0, Math.ceil(nextPassage - current))
}


/**
 * Valide une grille entière avant tout calcul : mêmes colonnes pour chaque
 * départ, heures HH:mm valides, ordre chronologique le long de chaque trajet
 * et ordre chronologique des départs pour chaque arrêt.
 */
export function isValidStopPassageTimetable(
  timetableByDeparture: readonly (readonly string[])[] | null | undefined,
): boolean {
  if (!Array.isArray(timetableByDeparture) || timetableByDeparture.length === 0) return false
  const stopCount = timetableByDeparture[0]?.length ?? 0
  if (stopCount === 0) return false

  const parseClock = (value: string): number | null => {
    if (typeof value !== 'string') return null
    const match = /^(\d{2}):(\d{2})$/.exec(value)
    if (!match) return null
    const hours = Number(match[1])
    const minutes = Number(match[2])
    return hours <= 23 && minutes <= 59 ? hours * 60 + minutes : null
  }

  const previousByStop = Array<number>(stopCount).fill(-1)
  for (const row of timetableByDeparture) {
    if (!Array.isArray(row) || row.length !== stopCount) return false
    let previousWithinTrip = -1
    for (let stopIndex = 0; stopIndex < stopCount; stopIndex += 1) {
      const passage = parseClock(row[stopIndex])
      if (passage === null || passage < previousWithinTrip ||
          passage < previousByStop[stopIndex]) return false
      previousWithinTrip = passage
      previousByStop[stopIndex] = passage
    }
  }
  return true
}

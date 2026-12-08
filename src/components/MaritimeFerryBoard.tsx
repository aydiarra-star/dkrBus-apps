import { useEffect, useMemo, useState } from 'react'
import { Anchor, Clock3, ExternalLink, Info } from 'lucide-react'
import { PassageArcs } from './PassageArcs'
import { PassageClock, usePassageClock } from './PassageClock'
import './MaritimeFerryBoard.css'

type Direction = 'outbound' | 'inbound'
type Departure = { label: string; minutes: number; timestamp: number }

const WEEKEND = [0, 6]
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

function nextIntervalDeparture(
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
      return { label: weekday === 0 || weekday === 6 ? 'Week-end' : 'Semaine', timestamp: candidate, minutes: seconds / 60 }
    }
  }
  return null
}

function nextF1Departure(now: number, direction: Direction): Departure | null {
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
    if (candidate !== undefined) return { label: isSunday ? 'Dimanche / jour férié' : 'Semaine', timestamp: candidate, minutes: Math.max(0, (candidate - now) / 60_000) }
  }
  return null
}
function countdownLabel(departure: Departure | null, now: number) {
  if (!departure) return 'Départ non publié'
  const seconds = Math.max(0, Math.floor((departure.timestamp - now) / 1000))
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const remainingSeconds = seconds % 60
  if (hours > 0) return `${hours} h ${String(minutes).padStart(2, '0')} min`
  if (minutes > 0) return `${minutes} min ${String(remainingSeconds).padStart(2, '0')} s`
  return `${remainingSeconds} s`
}

function Clock({ departure, now }: { departure: Departure | null; now: number }) {
  const withinActivationWindow = departure !== null && departure.timestamp - now <= 60 * 60 * 1000
  return (
    <div className="maritime-countdown" role="timer" aria-live="off">
      <strong>{departure && withinActivationWindow && <PassageArcs />}{!departure ? 'Départ non publié' : withinActivationWindow ? countdownLabel(departure, now) : 'Compte à rebours bientôt disponible'}</strong>
      {departure && withinActivationWindow && <PassageClock atMs={departure.timestamp} now={now} />}
    </div>
  )
}

export function MaritimeFerrySummary({ now }: { now: number }) {
  const departures = useMemo(() => ({
    F1Outbound: nextF1Departure(now, 'outbound'),
    F1Inbound: nextF1Departure(now, 'inbound'),
    F2: nextIntervalDeparture(now,
      (weekday) => WEEKEND.includes(weekday) ? '06:00' : '05:00',
      (weekday) => WEEKEND.includes(weekday) ? '18:00' : '19:00',
      (weekday) => WEEKEND.includes(weekday) ? 60 : 30),
    F3: nextIntervalDeparture(now, '06:15', '18:15', (weekday) => WEEKEND.includes(weekday) ? 30 : 15),
    F4: nextIntervalDeparture(now,
      (weekday) => WEEKEND.includes(weekday) ? '06:15' : '06:10',
      (weekday) => WEEKEND.includes(weekday) ? '17:45' : '17:50',
      (weekday) => WEEKEND.includes(weekday) ? 15 : 10),
  }), [now])
  const lines = [
    { id: 'F1', label: 'Gorée → Dakar', departure: departures.F1Outbound },
    { id: 'F1', label: 'Dakar → Gorée', departure: departures.F1Inbound },
    { id: 'F2', label: 'Rufisque → Dakar', departure: departures.F2 },
    { id: 'F3', label: 'Île → Port', departure: departures.F3 },
    { id: 'F4', label: 'Île → Port', departure: departures.F4 },
  ]
  return (
    <span className="network-summary-passage network-summary-multi-lines maritime-summary-countdown" role="group" aria-label="Prochains départs maritimes" aria-live="off">
      <span className="network-summary-lines">
        {lines.map(({ id, label, departure }) => {
          const withinActivationWindow = departure !== null && departure.timestamp - now <= 60 * 60 * 1000
          return (
            <span className="network-summary-line" key={`${id}-${label}`} role={departure ? 'timer' : undefined} aria-live="off">
              <strong>{!departure ? '—' : withinActivationWindow ? countdownLabel(departure, now) : 'Bientôt'}</strong>
              <small>{id} · {label}</small>
            </span>
          )
        })}
      </span>
    </span>
  )
}

export function MaritimeFerryBoard() {
  const [now, setNow] = useState(() => Date.now())
  const [directions, setDirections] = useState<Record<string, Direction>>({ F1: 'outbound', F2: 'outbound', F3: 'outbound', F4: 'outbound' })
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const f1 = useMemo(() => nextF1Departure(now, directions.F1), [now, directions.F1])
  const f2 = useMemo(() => {
    if (directions.F2 === 'inbound') return null
    return nextIntervalDeparture(
      now,
      (weekday) => WEEKEND.includes(weekday) ? '06:00' : '05:00',
      (weekday) => WEEKEND.includes(weekday) ? '18:00' : '19:00',
      (weekday) => WEEKEND.includes(weekday) ? 60 : 30,
    )
  }, [now, directions.F2])
  const f3 = useMemo(() => {
    if (directions.F3 === 'inbound') return null
    return nextIntervalDeparture(now, '06:15', '18:15', (weekday) => WEEKEND.includes(weekday) ? 30 : 15)
  }, [now, directions.F3])
  const f4 = useMemo(() => {
    if (directions.F4 === 'inbound') return null
    return nextIntervalDeparture(
      now,
      (weekday) => WEEKEND.includes(weekday) ? '06:15' : '06:10',
      (weekday) => WEEKEND.includes(weekday) ? '17:45' : '17:50',
      (weekday) => WEEKEND.includes(weekday) ? 15 : 10,
    )
  }, [now, directions.F4])
  const setDirection = (line: string, direction: Direction) => setDirections((current) => ({ ...current, [line]: direction }))

  return (
    <section className="maritime-board" aria-label="Réseau de ferries de Dakar">
      <header className="maritime-board-heading">
        <span className="maritime-board-icon"><Anchor size={17} /></span>
        <div><strong>Mobilité maritime</strong><small>Presqu’île de Dakar · Gorée · Rufisque · Ngor</small></div>
      </header>
      <p className="maritime-board-note"><Info size={14} /> Horaires théoriques, heure de Dakar (UTC+0). Les rotations peuvent varier selon la météo et les consignes de sécurité.</p>

      <article className="maritime-line maritime-line-f1">
        <div className="maritime-line-top"><span className="maritime-line-code">F1</span><div><strong>Dakar ↔ Gorée</strong><small>Gare Maritime de Dakar · Gare Maritime de Gorée</small></div></div>
        <div className="maritime-direction-toggle" role="group" aria-label="Sens de la ligne F1">
          <button type="button" aria-pressed={directions.F1 === 'outbound'} onClick={() => setDirection('F1', 'outbound')}>Gorée → Dakar</button>
          <button type="button" aria-pressed={directions.F1 === 'inbound'} onClick={() => setDirection('F1', 'inbound')}>Dakar → Gorée</button>
        </div>
        <Clock departure={f1} now={now} />
        <p className="maritime-source">Horaires de départ publiés par le Port Autonome de Dakar. Les départs spéciaux de vendredi, samedi et dimanche sont traités séparément.</p>
      </article>

      <article className="maritime-line">
        <div className="maritime-line-top"><span className="maritime-line-code">F2</span><div><strong>Dakar ↔ Rufisque</strong><small>Gare Maritime de Dakar · Gare Maritime de Rufisque</small></div></div>
        <div className="maritime-direction-toggle" role="group" aria-label="Sens de la ligne F2">
          <button type="button" aria-pressed={directions.F2 === 'outbound'} onClick={() => setDirection('F2', 'outbound')}>Rufisque → Dakar</button>
          <button type="button" aria-pressed={directions.F2 === 'inbound'} onClick={() => setDirection('F2', 'inbound')}>Dakar → Rufisque</button>
        </div>
        {directions.F2 === 'outbound' ? <Clock departure={f2} now={now} /> : <div className="maritime-unverified"><Clock3 size={15} /> Fréquence du sens Dakar → Rufisque non confirmée : compte à rebours désactivé.</div>}
        <p className="maritime-source">TransitRun confirme Rufisque → Dakar : toutes les 30 min en semaine et toutes les heures le week-end. Le sens retour reste sans compte à rebours, faute de fiche horaire distincte confirmée.</p>
      </article>

      <article className="maritime-line">
        <div className="maritime-line-top"><span className="maritime-line-code">F3</span><div><strong>Île de Ngor ↔ Port de Ngor</strong><small>Navette maritime · sens Île → Port / Port → Île</small></div></div>
        <div className="maritime-direction-toggle" role="group" aria-label="Sens de la ligne F3">
          <button type="button" aria-pressed={directions.F3 === 'outbound'} onClick={() => setDirection('F3', 'outbound')}>Île → Port</button>
          <button type="button" aria-pressed={directions.F3 === 'inbound'} onClick={() => setDirection('F3', 'inbound')}>Port → Île</button>
        </div>
        {directions.F3 === 'outbound' ? <Clock departure={f3} now={now} /> : <div className="maritime-unverified"><Clock3 size={15} /> Fréquence du sens Port → Île non confirmée : compte à rebours désactivé.</div>}
        <p className="maritime-source">TransitRun confirme Île → Port : fréquence de 15 min en semaine et 30 min le week-end. La fréquence du sens retour n’est pas suffisamment établie pour calculer son compte à rebours.</p>
      </article>

      <article className="maritime-line">
        <div className="maritime-line-top"><span className="maritime-line-code">F4</span><div><strong>Île de Ngor ↔ Port de Ngor</strong><small>Navette maritime · ligne distincte de F3</small></div></div>
        <div className="maritime-direction-toggle" role="group" aria-label="Sens de la ligne F4">
          <button type="button" aria-pressed={directions.F4 === 'outbound'} onClick={() => setDirection('F4', 'outbound')}>Île → Port</button>
          <button type="button" aria-pressed={directions.F4 === 'inbound'} onClick={() => setDirection('F4', 'inbound')}>Port → Île</button>
        </div>
        {directions.F4 === 'outbound' ? <Clock departure={f4} now={now} /> : <div className="maritime-unverified"><Clock3 size={15} /> Fréquence du sens Port → Île non confirmée : compte à rebours désactivé.</div>}
        <p className="maritime-source">TransitRun confirme Île → Port : fréquence de 10 min en semaine et 15 min le week-end. La fréquence du sens retour n’est pas suffisamment établie pour calculer son compte à rebours.</p>
      </article>

      <footer className="maritime-board-sources">
        <span>Sources consultées :</span>
        <a href="https://www.portdakar.sn/nos-services/trafic-passager/dakar-goree" target="_blank" rel="noreferrer">Port Autonome de Dakar <ExternalLink size={12} /></a>
        <a href="https://moovitapp.com/index/fr/transport_en_commun-lines-Dakar-5996-1618039" target="_blank" rel="noreferrer">SONAPAD / Moovit <ExternalLink size={12} /></a>
        <a href="https://transitrun.com/fr/public-transit-line_F1_226978" target="_blank" rel="noreferrer">TransitRun F1 <ExternalLink size={12} /></a>
        <a href="https://transitrun.com/fr/public-transit-line_F2_226979" target="_blank" rel="noreferrer">TransitRun F2 <ExternalLink size={12} /></a>
        <a href="https://transitrun.com/fr/public-transit-line_F3_226981" target="_blank" rel="noreferrer">TransitRun F3 <ExternalLink size={12} /></a>
        <a href="https://transitrun.com/fr/public-transit-line_F4_226980" target="_blank" rel="noreferrer">TransitRun F4 <ExternalLink size={12} /></a>
        <a href="https://appassets.mvtdev.com/map/48/l/5996/18051493.pdf#page=1" target="_blank" rel="noreferrer">Fiche horaire F3 <ExternalLink size={12} /></a>
        <a href="https://appassets.mvtdev.com/map/48/l/5996/18051524.pdf#page=1" target="_blank" rel="noreferrer">Fiche horaire F4 <ExternalLink size={12} /></a>
      </footer>
    </section>
  )
}

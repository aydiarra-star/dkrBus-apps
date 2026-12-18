import { useMemo, useState } from 'react'
import { Anchor } from 'lucide-react'
import { PassageArcs } from './PassageArcs'
import { usePassageClock } from './PassageClock'
import './MaritimeFerryBoard.css'

import { countdownLabel, isMaritimeServiceFinished, nextCosamaDeparture, nextF1Departure, nextIntervalDeparture, WEEKEND, type Departure, type Direction } from '../domain/maritime'

// Compatibility export: App.tsx and existing tests still import this helper here.
export { isMaritimeServiceFinished }

function Clock({ departure, now }: { departure: Departure | null; now: number }) {
  const withinActivationWindow = departure !== null && departure.timestamp - now <= 60 * 60 * 1000
  if (!departure || !withinActivationWindow) return null
  return (
    <div className="maritime-countdown" role="timer" aria-live="off">
      <strong>{departure.serviceActive && <PassageArcs />}{countdownLabel(departure, now)}</strong>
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
    COSAMAOutbound: nextCosamaDeparture(now, 'outbound'),
    COSAMAInbound: nextCosamaDeparture(now, 'inbound'),
  }), [now])
  const allDepartures = Object.values(departures).filter((departure): departure is Departure => departure !== null)
  const nextDeparture = allDepartures.sort((a, b) => a.timestamp - b.timestamp)[0] ?? null
  const maritimeServiceActive = allDepartures.some((departure) => departure.serviceActive)
  const maritimeFinished = isMaritimeServiceFinished(now)
  const withinActivationWindow = nextDeparture !== null && nextDeparture.timestamp - now <= 60 * 60 * 1000
  return (
    <span
      className={`network-summary-passage maritime-summary-countdown${maritimeFinished ? ' is-finished' : ''}`}
      role={nextDeparture && withinActivationWindow && !maritimeFinished ? 'timer' : 'group'}
      aria-label={maritimeFinished ? 'Fin de service' : 'Prochain départ maritime'}
      aria-live="off"
    >
      <strong>{maritimeFinished ? 'Fin de service' : <>{maritimeServiceActive && <PassageArcs />}{withinActivationWindow && nextDeparture ? countdownLabel(nextDeparture, now) : ''}</>}</strong>
    </span>
  )
}

export function MaritimeFerryBoard() {
  const now = usePassageClock()
  const [directions, setDirections] = useState<Record<string, Direction>>({ F1: 'outbound', F2: 'outbound', F3: 'outbound', F4: 'outbound', COSAMA: 'outbound' })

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
  const cosama = useMemo(() => nextCosamaDeparture(now, directions.COSAMA), [now, directions.COSAMA])
  const setDirection = (line: string, direction: Direction) => setDirections((current) => ({ ...current, [line]: direction }))

  return (
    <section className="maritime-board" aria-label="Réseau de ferries de Dakar">
      <header className="maritime-board-heading">
        <span className="maritime-board-icon"><Anchor size={17} /></span>
        <div><strong>Mobilité maritime</strong><small>Presqu’île de Dakar · Gorée · Rufisque · Ngor</small></div>
      </header>

      <article className="maritime-line maritime-line-f1">
        <div className="maritime-line-top"><span className="maritime-line-code">F1</span><div><strong>Dakar ↔ Gorée</strong><small>Gare Maritime de Dakar · Gare Maritime de Gorée</small></div></div>
        <div className="maritime-direction-toggle" role="group" aria-label="Sens de la ligne F1">
          <button type="button" aria-pressed={directions.F1 === 'outbound'} onClick={() => setDirection('F1', 'outbound')}>Gorée → Dakar</button>
          <button type="button" aria-pressed={directions.F1 === 'inbound'} onClick={() => setDirection('F1', 'inbound')}>Dakar → Gorée</button>
        </div>
        <Clock departure={f1} now={now} />
      </article>

      <article className="maritime-line">
        <div className="maritime-line-top"><span className="maritime-line-code">F2</span><div><strong>Dakar ↔ Rufisque</strong><small>Gare Maritime de Dakar · Gare Maritime de Rufisque</small></div></div>
        <div className="maritime-direction-toggle" role="group" aria-label="Sens de la ligne F2">
          <button type="button" aria-pressed={directions.F2 === 'outbound'} onClick={() => setDirection('F2', 'outbound')}>Rufisque → Dakar</button>
          <button type="button" aria-pressed={directions.F2 === 'inbound'} onClick={() => setDirection('F2', 'inbound')}>Dakar → Rufisque</button>
        </div>
        {directions.F2 === 'outbound' && <Clock departure={f2} now={now} />}
      </article>

      <article className="maritime-line">
        <div className="maritime-line-top"><span className="maritime-line-code">F3</span><div><strong>Île de Ngor ↔ Port de Ngor</strong><small>Navette maritime · sens Île → Port / Port → Île</small></div></div>
        <div className="maritime-direction-toggle" role="group" aria-label="Sens de la ligne F3">
          <button type="button" aria-pressed={directions.F3 === 'outbound'} onClick={() => setDirection('F3', 'outbound')}>Île → Port</button>
          <button type="button" aria-pressed={directions.F3 === 'inbound'} onClick={() => setDirection('F3', 'inbound')}>Port → Île</button>
        </div>
        {directions.F3 === 'outbound' && <Clock departure={f3} now={now} />}
      </article>

      <article className="maritime-line">
        <div className="maritime-line-top"><span className="maritime-line-code">F4</span><div><strong>Île de Ngor ↔ Port de Ngor</strong><small>Navette maritime · ligne distincte de F3</small></div></div>
        <div className="maritime-direction-toggle" role="group" aria-label="Sens de la ligne F4">
          <button type="button" aria-pressed={directions.F4 === 'outbound'} onClick={() => setDirection('F4', 'outbound')}>Île → Port</button>
          <button type="button" aria-pressed={directions.F4 === 'inbound'} onClick={() => setDirection('F4', 'inbound')}>Port → Île</button>
        </div>
        {directions.F4 === 'outbound' && <Clock departure={f4} now={now} />}
      </article>


      <article className="maritime-line maritime-line-cosama">
        <div className="maritime-line-top"><span className="maritime-line-code">F5</span><div><strong>Dakar ↔ Ziguinchor</strong><small>Navette interurbaine · COSAMA · Port de Dakar / Port de Ziguinchor</small></div></div>
        <div className="maritime-direction-toggle" role="group" aria-label="Sens de la liaison COSAMA">
          <button type="button" aria-pressed={directions.COSAMA === 'outbound'} onClick={() => setDirection('COSAMA', 'outbound')}>Dakar → Ziguinchor</button>
          <button type="button" aria-pressed={directions.COSAMA === 'inbound'} onClick={() => setDirection('COSAMA', 'inbound')}>Ziguinchor → Dakar</button>
        </div>
        <Clock departure={cosama} now={now} />
        <p className="maritime-source">Aline Sitoé Diatta : mar. et ven. à 20 h / jeu. et dim. à 13 h. Aguène : rotations complémentaires publiées selon le programme. Diambogne : aucun départ affiché (NA). Présence à la gare maritime au moins 2 h avant le départ ; horaires susceptibles d’être modifiés.</p>
        <div className="maritime-board-sources"><a href="https://www.cosama.sn/horaire_voyage.php" target="_blank" rel="noreferrer">Horaires COSAMA ↗</a><a href="https://batobi.sn/" target="_blank" rel="noreferrer">Billetterie BATOBI ↗</a></div>
      </article>
    </section>
  )
}

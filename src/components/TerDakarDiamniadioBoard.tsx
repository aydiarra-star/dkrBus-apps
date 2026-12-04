import { useMemo } from 'react'
import { PassageClock } from './PassageClock'
import { formatPassageCountdown, nextReferencePassage } from '../domain/headways'
import {
  GARES_TER_DAKAR_DIAMNIADIO,
  libelleFrequenceTerDakarDiamniadio,
  TER_DAKAR_DIAMNIADIO_DISTANCE_KM,
  TER_DAKAR_DIAMNIADIO_DUREE_MINUTES,
  TER_DAKAR_DIAMNIADIO_FREQUENCIES,
  type TerDakarDiamniadioDirection,
} from '../domain/terDakarDiamniadio'

interface TerDakarDiamniadioBoardProps { now: number }

const DIRECTIONS: readonly { id: TerDakarDiamniadioDirection; label: string; origin: string; destination: string }[] = [
  { id: 'aller', label: 'Aller', origin: 'Dakar', destination: 'Diamniadio' },
  { id: 'retour', label: 'Retour', origin: 'Diamniadio', destination: 'Dakar' },
]

export function TerDakarDiamniadioBoard({ now }: TerDakarDiamniadioBoardProps) {
  const schedules = useMemo(() => DIRECTIONS.map(direction => {
    const gares = direction.id === 'aller'
      ? GARES_TER_DAKAR_DIAMNIADIO
      : [...GARES_TER_DAKAR_DIAMNIADIO].reverse()
    const rows = gares.map((gare, index) => {
      const offset = direction.id === 'aller'
        ? gare.offsetAller
        : TER_DAKAR_DIAMNIADIO_DUREE_MINUTES - gare.offsetAller
      const passage = nextReferencePassage(TER_DAKAR_DIAMNIADIO_FREQUENCIES, now, offset)
      return passage ? {
        id: gare.id, nom: gare.nom, offset,
        estDepart: index === 0, estTerminus: index === gares.length - 1,
        passageAt: passage.nextDepartureAt, dansMinutes: passage.minutes,
      } : null
    })
    return { ...direction, rows: rows.filter((row): row is NonNullable<typeof row> => row !== null), complete: rows.every(Boolean) }
  }), [now])

  return (
    <section className="ter-dd-board" aria-label="Comptes à rebours TER dans les deux sens">
      <div className="ter-dd-summary" aria-label="Informations du tronçon Dakar - Diamniadio">
        <article className="ter-dd-summary-card">
          <span>FRÉQUENCE</span><strong>8 / 20 min</strong>
          <small>Lun.–sam. / dim. et jours fériés</small>
        </article>
        <article className="ter-dd-summary-card">
          <span>LONGUEUR</span><strong>{TER_DAKAR_DIAMNIADIO_DISTANCE_KM} km</strong>
          <small>Dakar ↔ Diamniadio</small>
        </article>
        <article className="ter-dd-summary-card">
          <span>ARRÊTS</span><strong>13</strong><small>Gares desservies</small>
        </article>
      </div>
      {schedules.map(schedule => (
        <section className="ter-dd-direction" key={schedule.id} aria-label={`TER ${schedule.label} ${schedule.origin} vers ${schedule.destination}`}>
          <header className="ter-dd-heading">
            <div><h3>Direction {schedule.label}</h3><p>{schedule.origin} → {schedule.destination}</p></div>
          </header>
          {schedule.complete ? (
            <>
              <p className="ter-dd-context">Prochains passages par gare · Durée de parcours env. {TER_DAKAR_DIAMNIADIO_DUREE_MINUTES} min</p>
              <ol className="ter-dd-stops">
                {schedule.rows.map(row => (
                  <li className="ter-dd-stop" key={row.id}>
                    <span className="ter-dd-stop-copy">
                      <strong>{row.nom}</strong>
                      <small>{row.estDepart ? 'Départ' : row.estTerminus ? 'Terminus' : `+ ${row.offset} min`}</small>
                    </span>
                    <span className="ter-dd-passage" role="timer" aria-live="off">
                      <strong>Dans {formatPassageCountdown(row.dansMinutes)}</strong>
                      <PassageClock atMs={Date.parse(row.passageAt)} now={now} />
                    </span>
                  </li>
                ))}
              </ol>
            </>
          ) : <p className="ter-dd-unavailable">Aucun prochain départ disponible dans la grille déclarée pour ce sens.</p>}
        </section>
      ))}
      <p className="ter-dd-frequency-note">{libelleFrequenceTerDakarDiamniadio()}</p>
    </section>
  )
}

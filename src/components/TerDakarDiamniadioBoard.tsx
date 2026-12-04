import { useMemo } from 'react'
import { PassageClock } from './PassageClock'
import { formatPassageCountdown, nextReferencePassage } from '../domain/headways'
import { OFFICIAL_REFERENCE_FREQUENCIES } from '../domain/frequencies'
import { TER_STOPS } from '../domain/corridors'
import { terTravelTimeMidpointMinutes } from '../domain/terTravelTimes'

interface TerDakarDiamniadioBoardProps { now: number }

const DIRECTIONS = [
  { id: 'aller' as const, label: 'Aller', origin: 'Dakar', destination: 'Aéroport de Dakar – AIBD' },
  { id: 'retour' as const, label: 'Retour', origin: 'Aéroport de Dakar – AIBD', destination: 'Dakar' },
]

const PHASE_ONE_FREQUENCIES = OFFICIAL_REFERENCE_FREQUENCIES.ter.filter(
  frequency => frequency.routeSegment === 'DAKAR_DIAMNIADIO',
)
const PHASE_TWO_FREQUENCIES = OFFICIAL_REFERENCE_FREQUENCIES.ter.filter(
  frequency => frequency.routeSegment === 'DIAMNIADIO_AIBD',
)
const DIAMNIADIO_MINUTES = terTravelTimeMidpointMinutes('ter-diamniadio')
const AIBD_MINUTES = terTravelTimeMidpointMinutes('ter-aibd')
const EXTENSION_MINUTES = Math.max(0, AIBD_MINUTES - DIAMNIADIO_MINUTES)

/**
 * Chaque gare affiche le prochain créneau théorique de son segment.
 * La phase 1 et l'extension aéroport gardent leurs fréquences distinctes.
 * Les décalages proviennent du référentiel de durées de parcours du projet;
 * ils ne constituent pas une mesure de temps réel.
 */
export function TerDakarDiamniadioBoard({ now }: TerDakarDiamniadioBoardProps) {
  const schedules = useMemo(() => DIRECTIONS.map(direction => {
    const gares = direction.id === 'aller' ? TER_STOPS : [...TER_STOPS].reverse()
    const rows = gares.map((gare, index) => {
      const isAirportSegment = gare.id === 'ter-diamniadio' || gare.id === 'ter-aibd'
      const frequencies = isAirportSegment ? PHASE_TWO_FREQUENCIES : PHASE_ONE_FREQUENCIES
      const cumulativeMinutes = terTravelTimeMidpointMinutes(gare.id)
      const offset = isAirportSegment
        ? direction.id === 'aller'
          ? gare.id === 'ter-diamniadio' ? 0 : EXTENSION_MINUTES
          : gare.id === 'ter-aibd' ? 0 : EXTENSION_MINUTES
        : direction.id === 'aller'
          ? cumulativeMinutes
          : DIAMNIADIO_MINUTES - cumulativeMinutes
      const passage = nextReferencePassage(frequencies, now, offset)
      return passage ? {
        id: gare.id,
        nom: gare.name,
        offset,
        isAirportSegment,
        estDepart: index === 0,
        estTerminus: index === gares.length - 1,
        passageAt: passage.nextDepartureAt,
        dansMinutes: passage.minutes,
        headwayMinutes: passage.headwayMinutes,
      } : null
    })
    return { ...direction, rows: rows.filter((row): row is NonNullable<typeof row> => row !== null), complete: rows.every(Boolean) }
  }), [now])

  return (
    <section className="ter-dd-board" aria-label="Comptes à rebours TER dans les deux sens">
      <div className="ter-dd-summary" aria-label="Informations de la ligne TER Dakar - AIBD">
        <article className="ter-dd-summary-card">
          <span>FRÉQUENCES</span><strong>8 / 20 · 24 / 30 min</strong>
          <small>Dakar–Diamniadio · Diamniadio–AIBD</small>
        </article>
        <article className="ter-dd-summary-card">
          <span>LONGUEUR</span><strong>55 km</strong>
          <small>Dakar ↔ Aéroport AIBD</small>
        </article>
        <article className="ter-dd-summary-card">
          <span>GARES</span><strong>14</strong><small>Gares desservies</small>
        </article>
      </div>
      {schedules.map(schedule => (
        <section className="ter-dd-direction" key={schedule.id} aria-label={`TER ${schedule.label} ${schedule.origin} vers ${schedule.destination}`}>
          <header className="ter-dd-heading">
            <div><h3>Direction {schedule.label}</h3><p>{schedule.origin} → {schedule.destination}</p></div>
          </header>
          {schedule.complete ? (
            <>
              <p className="ter-dd-context">Prochains passages théoriques par gare · fréquence adaptée à chaque section</p>
              <ol className="ter-dd-stops">
                {schedule.rows.map(row => (
                  <li className="ter-dd-stop" key={row.id} data-segment={row.isAirportSegment ? 'diamniadio-aibd' : 'dakar-diamniadio'}>
                    <span className="ter-dd-stop-copy">
                      <strong>{row.nom}</strong>
                      <small>{row.estDepart ? 'Départ' : row.estTerminus ? 'Terminus' : row.isAirportSegment ? 'Section aéroport' : 'Section urbaine'}</small>
                    </span>
                    <span className="ter-dd-passage" role="timer" aria-live="off">
                      <strong>{formatPassageCountdown(row.dansMinutes)}</strong>
                      <PassageClock atMs={Date.parse(row.passageAt)} now={now} />
                    </span>
                  </li>
                ))}
              </ol>
            </>
          ) : <p className="ter-dd-unavailable">Aucun prochain départ disponible dans la grille déclarée pour ce sens.</p>}
        </section>
      ))}
      <p className="ter-dd-frequency-note">Fréquences distinctes : 8 min entre Dakar et Diamniadio, 24 min entre Diamniadio et AIBD en semaine ; 20 min et 30 min le dimanche et les jours fériés.</p>
    </section>
  )
}

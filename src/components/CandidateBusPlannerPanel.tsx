import { useEffect, useState } from 'react'
import type { RemoteMobilityGraph } from '../domain/mobilityKnowledge'
import type { CandidateBusLeg, CandidateBusPlan, CandidateBusRide, CandidateBusTransfer } from '../routing/candidateBusTopology'

type Endpoint = { stopId?: string; label?: string }

type CandidateBusDisplayLeg =
  | { kind: 'ride'; rides: CandidateBusRide[] }
  | { kind: 'transfer'; transfer: CandidateBusTransfer }

/** Regroupe les tronçons contigus d'un même sens pour afficher un trajet lisible. */
function displayLegs(legs: CandidateBusLeg[]): CandidateBusDisplayLeg[] {
  const displayed: CandidateBusDisplayLeg[] = []
  for (const leg of legs) {
    const previous = displayed.at(-1)
    if (leg.kind === 'ride') {
      if (previous?.kind === 'ride') {
        const lastRide = previous.rides.at(-1)
        if (lastRide && lastRide.directionRecordId === leg.directionRecordId &&
          lastRide.lineRecordId === leg.lineRecordId && lastRide.toStopId === leg.fromStopId) {
          previous.rides.push(leg)
          continue
        }
      }
      displayed.push({ kind: 'ride', rides: [leg] })
    } else {
      displayed.push({ kind: 'transfer', transfer: leg })
    }
  }
  return displayed
}
type ViewState =
  | { status: 'loading' }
  | { status: 'ready'; plan: CandidateBusPlan }
  | { status: 'error'; message: string }

function endpointFor(graph: RemoteMobilityGraph, endpoint: Endpoint) {
  if (endpoint.stopId && graph.reference_stops.some((stop) => stop.id === endpoint.stopId)) {
    return { stopId: endpoint.stopId }
  }
  const label = endpoint.label?.trim()
  if (!label || /^(ma position|point choisi sur la carte|point de départ|destination)$/i.test(label)) return null
  return { name: label }
}

function networkLabel(code: string): string {
  return code === 'aftu' || code === 'tata' ? 'AFTU / TATA' : 'DDD'
}

function servicePatternLabel(pattern: {
  periodLabel: string | null
  serviceStart: string | null
  serviceStartEarliest: string | null
  serviceStartLatest: string | null
  serviceEnd: string | null
  serviceEndEarliest: string | null
  serviceEndLatest: string | null
  headwayMinMinutes: number | null
  headwayMaxMinutes: number | null
  expectedWaitMinutes: number | null
  status: 'candidate' | 'verified'
}): string {
  const parts: string[] = []
  if (pattern.periodLabel) parts.push(pattern.periodLabel)
  if (pattern.headwayMinMinutes !== null && pattern.headwayMaxMinutes !== null) {
    parts.push(pattern.headwayMinMinutes === pattern.headwayMaxMinutes
      ? `intervalle ${pattern.headwayMinMinutes} min`
      : `intervalle ${pattern.headwayMinMinutes}–${pattern.headwayMaxMinutes} min`)
  } else if (pattern.headwayMinMinutes !== null) {
    parts.push(`intervalle minimal ${pattern.headwayMinMinutes} min`)
  } else if (pattern.headwayMaxMinutes !== null) {
    parts.push(`intervalle maximal ${pattern.headwayMaxMinutes} min`)
  }
  if (pattern.expectedWaitMinutes !== null) parts.push(`attente moyenne annoncée ${pattern.expectedWaitMinutes} min`)
  const start = pattern.serviceStart
    ?? (pattern.serviceStartEarliest && pattern.serviceStartLatest ? `entre ${pattern.serviceStartEarliest} et ${pattern.serviceStartLatest}` : pattern.serviceStartEarliest ? `à partir de ${pattern.serviceStartEarliest} (borne indicative)` : pattern.serviceStartLatest ? `au plus tard ${pattern.serviceStartLatest}` : null)
  const end = pattern.serviceEnd
    ?? (pattern.serviceEndEarliest && pattern.serviceEndLatest ? `entre ${pattern.serviceEndEarliest} et ${pattern.serviceEndLatest}` : pattern.serviceEndEarliest ? `à partir de ${pattern.serviceEndEarliest} (borne indicative)` : pattern.serviceEndLatest ? `au plus tard ${pattern.serviceEndLatest}` : null)
  if (start || end) parts.push(`service ${start ?? 'début inconnu'}–${end ?? 'fin inconnue'}`)
  if (!parts.length) return ''
  return `${pattern.status === 'verified' ? 'Donnée de service documentée' : 'Indication de service candidate'} : ${parts.join(' · ')}.`
}

function directionLabel(code: string, status: 'candidate' | 'verified'): string {
  const value = code.toLowerCase().replace(/[-_]+/g, ' ')
  const direction = /reverse|derived|candidate/.test(value) ? 'sens inverse candidat'
    : /return|inbound|retour/.test(value) ? 'sens retour'
      : /outbound|aller/.test(value) ? 'sens aller' : 'sens à confirmer'
  return `${direction} · ${status === 'verified' ? 'direction vérifiée' : 'direction candidate à confirmer'}`
}

export function CandidateBusPlannerPanel({
  origin,
  destination,
  maxChanges,
  networkCodes,
  enabled,
}: {
  origin?: Endpoint
  destination?: Endpoint
  maxChanges: number
  networkCodes: string[]
  enabled: boolean
}) {
  const [view, setView] = useState<ViewState>({ status: 'loading' })
  const headingNetworks = [
    ...(networkCodes.includes('ddd') ? ['DDD'] : []),
    ...(networkCodes.some(code => code === 'aftu' || code === 'tata') ? ['AFTU / TATA'] : []),
  ].join(' · ')

  useEffect(() => {
    let current = true
    if (!enabled || !origin || !destination) {
      setView({ status: 'ready', plan: { status: 'unavailable', journeys: [], message: 'Sélectionnez deux arrêts identifiables pour rechercher un parcours bus candidat.' } })
      return () => { current = false }
    }
    setView({ status: 'loading' })
    void (async () => {
      try {
        const { ensureMobilityGraphLoaded } = await import('../domain/lazyMobilityGraph')
        await ensureMobilityGraphLoaded()
        const { getRemoteMobilityGraph } = await import('../domain/mobilityKnowledge')
        const { planCandidateBusJourneys } = await import('../routing/candidateBusTopology')
        const graph = getRemoteMobilityGraph()
        if (!graph) {
          if (current) setView({ status: 'error', message: 'Le graphe documentaire bus est indisponible. Aucun parcours candidat ne peut être calculé.' })
          return
        }
        const from = endpointFor(graph, origin)
        const to = endpointFor(graph, destination)
        if (!from || !to) {
          if (current) setView({ status: 'ready', plan: { status: 'unavailable', journeys: [], message: 'Choisissez des arrêts nommés ou publiés ; un point cartographique sans identité d’arrêt ne suffit pas.' } })
          return
        }
        const plan = planCandidateBusJourneys(graph, from, to, { maxChanges, maxJourneys: 5, networkCodes })
        if (current) setView({ status: 'ready', plan })
      } catch {
        if (current) setView({ status: 'error', message: 'Le calcul des parcours bus candidats a échoué. Les trajets confirmés restent indépendants.' })
      }
    })()
    return () => { current = false }
  }, [origin, destination, origin?.stopId, origin?.label, destination?.stopId, destination?.label, maxChanges, networkCodes.join('|'), enabled])

  return (
    <section className="candidate-bus-panel" aria-label="Parcours bus candidats">
      <div className="candidate-bus-heading">
        <span className="eyebrow">{headingNetworks}</span>
        <strong>Parcours candidats — à vérifier</strong>
      </div>
      {view.status === 'loading' ? (
        <p role="status">Recherche des segments bus documentés…</p>
      ) : view.status === 'error' ? (
        <p role="status">{view.message}</p>
      ) : view.plan.journeys.length === 0 ? (
        <p role="status">{view.plan.message}</p>
      ) : (
        <>
          <p>{view.plan.message}</p>
          <ol className="candidate-bus-journeys">
            {view.plan.journeys.map((journey, index) => (
              <li key={journey.legs.map((leg) => leg.kind === 'ride' ? leg.directionRecordId + leg.fromStopId : leg.fromStopId + leg.toStopId).join('|')}>
                <strong>Parcours candidat {index + 1} · {journey.lineChanges === 0 ? 'sans correspondance' : journey.lineChanges + ' correspondance' + (journey.lineChanges > 1 ? 's' : '')}</strong>
                <ol>
                  {displayLegs(journey.legs).map((displayLeg, legIndex) => displayLeg.kind === 'ride' ? (() => {
                    const first = displayLeg.rides[0]
                    const last = displayLeg.rides[displayLeg.rides.length - 1]
                    const stopNames = [first.fromStopName, ...displayLeg.rides.map(ride => ride.toStopName)]
                    return (
                      <li key={first.directionRecordId + first.fromStopId}>
                        <strong>{networkLabel(first.networkCode)} {first.lineCode}</strong> · {stopNames.join(' → ')}
                        <small>{directionLabel(first.directionCode, first.directionStatus)} · séquence contiguë documentée.</small>
                        {first.servicePatterns.map((pattern, patternIndex) => (
                          <small key={patternIndex}>{servicePatternLabel(pattern)}</small>
                        ))}
                        {first.servicePatterns.length === 0 && <small>Aucun horaire ni intervalle de passage exploitable pour ce sens.</small>}
                      </li>
                    )
                  })() : (
                    <li key={displayLeg.transfer.fromStopId + displayLeg.transfer.toStopId + legIndex}>
                      <strong>Correspondance candidate</strong> · {displayLeg.transfer.fromStopName}{displayLeg.transfer.fromStopId === displayLeg.transfer.toStopId ? '' : ' → ' + displayLeg.transfer.toStopName}
                      <small>{displayLeg.transfer.status === 'verified' ? 'Correspondance documentée' : 'Correspondance candidate'} · {displayLeg.transfer.explanation} {displayLeg.transfer.walkingSeconds !== null ? `Marche documentée : ${Math.ceil(displayLeg.transfer.walkingSeconds / 60)} min${displayLeg.transfer.walkingMeters !== null ? ` · ${Math.round(displayLeg.transfer.walkingMeters)} m` : ''}.` : 'Durée et distance de marche non confirmées.'}</small>
                    </li>
                  ))}
                </ol>
                <p className="candidate-bus-unknown">Départ, attente, durée totale et marche : non calculés faute de données vérifiées.</p>
              </li>
            ))}
          </ol>
        </>
      )}
      <p className="candidate-bus-disclaimer">Ces parcours ne sont pas des horaires confirmés. Une correspondance candidate ne garantit pas un accès physique praticable. Les trajets TER/BRT confirmés sont affichés séparément.</p>
    </section>
  )
}

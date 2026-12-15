import { useEffect, useState } from 'react'
import type { RemoteMobilityGraph } from '../domain/mobilityKnowledge'
import type { CandidateBusLeg, CandidateBusPlan, CandidateBusRide } from '../routing/candidateBusTopology'

type Endpoint = { stopId?: string; label?: string }

function shouldShowServicePatterns(legs: CandidateBusLeg[], index: number, current: CandidateBusRide): boolean {
  const previous = legs[index - 1]
  return index === 0 || !previous || !('directionRecordId' in previous) || previous.directionRecordId !== current.directionRecordId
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
                  {journey.legs.map((leg, legIndex) => leg.kind === 'ride' ? (
                    <li key={leg.directionRecordId + leg.fromStopId + leg.toStopId}>
                      <strong>{networkLabel(leg.networkCode)} {leg.lineCode}</strong> · {leg.fromStopName} → {leg.toStopName}
                      <small>{directionLabel(leg.directionCode, leg.directionStatus)} · séquence contiguë documentée.</small>
                      {shouldShowServicePatterns(journey.legs, legIndex, leg) && (
                        <>
                          {leg.servicePatterns.map((pattern, patternIndex) => (
                            <small key={patternIndex}>{servicePatternLabel(pattern)}</small>
                          ))}
                          {leg.servicePatterns.length === 0 && <small>Aucun horaire ni intervalle de passage exploitable pour ce sens.</small>}
                        </>
                      )}
                    </li>
                  ) : (
                    <li key={leg.fromStopId + leg.toStopId + legIndex}>
                      <strong>Correspondance candidate</strong> · {leg.fromStopName}{leg.fromStopId === leg.toStopId ? '' : ' → ' + leg.toStopName}
                      <small>{leg.status === 'verified' ? 'Correspondance documentée' : 'Correspondance candidate'} · {leg.explanation} {leg.walkingSeconds !== null ? `Marche documentée : ${Math.ceil(leg.walkingSeconds / 60)} min${leg.walkingMeters !== null ? ` · ${Math.round(leg.walkingMeters)} m` : ''}.` : 'Durée et distance de marche non confirmées.'}</small>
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

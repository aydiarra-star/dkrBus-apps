import { useEffect, useState } from 'react'
import type { CandidateBusPlan } from '../routing/candidateBusTopology'
import { resolveCandidateEndpoint } from '../routing/documentaryEndpoint'
import type { RemoteMobilityGraph } from '../domain/mobilityKnowledge'
import { candidateBusRouteResults, groupCandidateBusLegs } from '../routing/candidateBusPresentation'
import type { RouteResult } from '../routing/routeResults'

export type CandidateEndpoint = { kind?: 'documentary' | 'reference' | 'published' | 'map'; stopId?: string; label?: string; lat?: number; lng?: number }

const UNRESOLVED_CANDIDATE_ENDPOINT_MESSAGE = 'Aucun arrêt documentaire géolocalisé et non ambigu n’a été trouvé à proximité du point GPS. Choisissez un arrêt nommé ou publié.'

export function isIdentifiableEndpoint(endpoint: CandidateEndpoint): boolean {
  if (endpoint.kind === 'map') return Number.isFinite(endpoint.lat) && Number.isFinite(endpoint.lng)
    && endpoint.lat! >= 12 && endpoint.lat! <= 17 && endpoint.lng! >= -18 && endpoint.lng! <= -11
  if (endpoint.stopId?.trim()) return true
  const label = endpoint.label?.trim()
  return Boolean(label && !/^(ma position|point choisi sur la carte|point de départ|destination)$/i.test(label))
}

type ViewState =
  | { status: 'loading' }
  | { status: 'ready'; plan: CandidateBusPlan; results: RouteResult[] }
  | { status: 'error'; message: string }

function endpointFor(graph: RemoteMobilityGraph, endpoint: CandidateEndpoint) {
  return resolveCandidateEndpoint(graph, endpoint)
}

export function networkLabel(code: string): string {
  if (code === 'aftu' || code === 'tata') return 'AFTU / TATA'
  if (code === 'ter') return 'TER'
  if (code === 'brt') return 'BRT'
  return 'DDD'
}

export function keepBusLinkedCandidatePlan(plan: CandidateBusPlan): CandidateBusPlan {
  if (plan.status !== 'candidate') return plan
  const journeys = plan.journeys.filter(journey => journey.legs.some(leg =>
    leg.kind === 'ride' && ['ddd', 'aftu', 'tata'].includes(leg.networkCode),
  ))
  if (!journeys.length) {
    return {
      status: 'unavailable',
      journeys: [],
      message: 'Aucun parcours candidat ne relie les arrêts via un tronçon DDD ou AFTU / TATA.',
    }
  }
  return journeys.length === plan.journeys.length ? plan : { ...plan, journeys }
}

export function servicePatternLabel(pattern: {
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
  if (pattern.expectedWaitMinutes !== null) parts.push(`attente moyenne théorique ${pattern.expectedWaitMinutes} min`)
  const start = pattern.serviceStart
    ?? (pattern.serviceStartEarliest && pattern.serviceStartLatest ? `entre ${pattern.serviceStartEarliest} et ${pattern.serviceStartLatest}` : pattern.serviceStartEarliest ? `début au plus tôt ${pattern.serviceStartEarliest}` : pattern.serviceStartLatest ? `au plus tard ${pattern.serviceStartLatest}` : null)
  const end = pattern.serviceEnd
    ?? (pattern.serviceEndEarliest && pattern.serviceEndLatest ? `entre ${pattern.serviceEndEarliest} et ${pattern.serviceEndLatest}` : pattern.serviceEndEarliest ? `fin au plus tôt ${pattern.serviceEndEarliest}` : pattern.serviceEndLatest ? `au plus tard ${pattern.serviceEndLatest}` : null)
  if (start || end) parts.push(`service ${start ?? 'début inconnu'}–${end ?? 'fin inconnue'}`)
  if (!parts.length) return ''
  return `${pattern.status === 'verified' ? 'Donnée de service documentée' : 'Service à confirmer'} : ${parts.join(' · ')}.`
}

export function directionEvidenceLabel(directionMethod: string | null | undefined): string {
  if (directionMethod === 'reverse_derived') return 'ordre inverse dérivé du sens aller ; retour non confirmé.'
  if (directionMethod === 'source_documented') return 'ordre des arrêts issu de la source ; ligne et sens à confirmer.'
  return 'méthode de sens non documentée ; à vérifier.'
}

export function directionLabel(code: string, status: 'candidate' | 'verified'): string {
  const endpoints = code.split('→').map(value => value.trim())
  const originLabel = endpoints[0]?.replace(/^(?:outbound|inbound|aller|retour)\s*[·:–-]?\s*/i, '').trim()
  const explicitDirection = endpoints.length === 2 && originLabel && endpoints[1]
    ? `${originLabel} → ${endpoints[1]}` : null
  const value = code.toLowerCase().replace(/[-_]+/g, ' ')
  const direction = explicitDirection ?? (/reverse|derived/.test(value) ? 'sens inverse candidat'
    : /return|inbound|retour/.test(value) ? 'sens retour'
      : /outbound|aller/.test(value) ? 'sens aller' : 'sens à confirmer')
  return `${direction} · ${status === 'verified' ? 'direction vérifiée' : 'direction candidate à confirmer'}`
}

export function CandidateBusPlannerPanel({
  origin,
  destination,
  maxChanges,
  networkCodes,
  enabled,
  onPlan,
  requestKey,
}: {
  origin?: CandidateEndpoint
  destination?: CandidateEndpoint
  maxChanges: number
  networkCodes: string[]
  enabled: boolean
  onPlan?: (plan: CandidateBusPlan | null, requestKey: string) => void
  requestKey: string
}) {
  const [view, setView] = useState<ViewState>({ status: 'loading' })
  const headingNetworks = [
    ...(networkCodes.includes('ddd') ? ['DDD'] : []),
    ...(networkCodes.some(code => code === 'aftu' || code === 'tata') ? ['AFTU / TATA'] : []),
    ...(networkCodes.includes('ter') ? ['TER'] : []),
    ...(networkCodes.includes('brt') ? ['BRT'] : []),
  ].join(' · ')

  useEffect(() => {
    let current = true
    onPlan?.(null, requestKey)
    if (!enabled || !origin || !destination || !isIdentifiableEndpoint(origin) || !isIdentifiableEndpoint(destination)) {
      const message = origin && destination && (!isIdentifiableEndpoint(origin) || !isIdentifiableEndpoint(destination))
        ? UNRESOLVED_CANDIDATE_ENDPOINT_MESSAGE
        : 'Sélectionnez deux arrêts identifiables pour rechercher un parcours bus candidat.'
      const plan: CandidateBusPlan = { status: 'unavailable', journeys: [], message }
      onPlan?.(plan, requestKey)
      setView({ status: 'ready', plan, results: candidateBusRouteResults(plan) })
      return () => { current = false; onPlan?.(null, requestKey) }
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
          if (current) { onPlan?.(null, requestKey); setView({ status: 'error', message: 'Le graphe documentaire multimodal est indisponible. Aucun parcours candidat ne peut être calculé.' }) }
          return
        }
        const from = endpointFor(graph, origin)
        const to = endpointFor(graph, destination)
        if (!from || !to) {
          const plan: CandidateBusPlan = { status: 'unavailable', journeys: [], message: UNRESOLVED_CANDIDATE_ENDPOINT_MESSAGE }
          if (current) { onPlan?.(plan, requestKey); setView({ status: 'ready', plan, results: candidateBusRouteResults(plan) }) }
          return
        }
        let plan = keepBusLinkedCandidatePlan(planCandidateBusJourneys(graph, from, to, { maxChanges, maxJourneys: 5, networkCodes }))
        const gpsMatches = [from, to].flatMap(endpoint => 'geographicMatch' in endpoint && endpoint.geographicMatch
          ? [`Point GPS rapproché du repère « ${endpoint.geographicMatch.stopName} » à ${endpoint.geographicMatch.distanceMeters} m.`]
          : [])
        if (gpsMatches.length) {
          plan = { ...plan, message: `${gpsMatches.join(' ')} Ce repère géographique n’est pas une preuve de quai bus ni d’accès voyageurs. ${plan.message}` }
        }
        if (current) { onPlan?.(plan, requestKey); setView({ status: 'ready', plan, results: candidateBusRouteResults(plan) }) }
      } catch {
        if (current) { onPlan?.(null, requestKey); setView({ status: 'error', message: 'Le calcul des parcours bus candidats a échoué. Les trajets confirmés restent indépendants.' }) }
      }
    })()
    return () => { current = false; onPlan?.(null, requestKey) }
  }, [origin, destination, origin?.stopId, origin?.label, origin?.lat, origin?.lng, destination?.stopId, destination?.label, destination?.lat, destination?.lng, maxChanges, networkCodes.join('|'), enabled, onPlan, requestKey])

  const usesExactNameCrosswalk = [origin, destination].some(endpoint => endpoint?.kind === 'reference' || endpoint?.kind === 'published')

  const candidateResults = view.status === 'ready'
    ? view.results.filter((result): result is Extract<RouteResult, { kind: 'candidate' }> => result.kind === 'candidate')
    : []

  return (
    <section className="candidate-bus-panel" aria-label="Parcours bus candidats" data-result-kind={view.status === 'ready' ? view.results.map(result => result.kind).join(' ') : view.status}>
      <div className="candidate-bus-heading">
        <span className="eyebrow">{headingNetworks}</span>
        <strong>Parcours candidats — à vérifier</strong>
      </div>
      {usesExactNameCrosswalk && view.status !== 'loading' && (
        <p role="status">Rapprochement par nom exact du catalogue géographique vers le graphe documentaire : identité candidate uniquement ; accès et quai non confirmés.</p>
      )}
      {view.status === 'loading' ? (
        <p role="status">Recherche des segments documentaires…</p>
      ) : view.status === 'error' ? (
        <p role="status">{view.message}</p>
      ) : view.plan.journeys.length === 0 ? (
        <p role="status">{view.plan.message}</p>
      ) : (
        <>
          <p>{view.plan.message}</p>
          <ol className="candidate-bus-journeys">
            {candidateResults.map(({ journey, id }, index) => (
              <li key={id}>
                <strong>Parcours candidat {index + 1} · {journey.lineChanges === 0 ? 'sans correspondance' : journey.lineChanges + ' correspondance' + (journey.lineChanges > 1 ? 's' : '')}</strong>
                <ol>
                  {groupCandidateBusLegs(journey.legs).map((displayLeg, legIndex) => displayLeg.kind === 'ride' ? (() => {
                    const first = displayLeg.rides[0]
                    const stopNames = [first.fromStopName, ...displayLeg.rides.map(ride => ride.toStopName)]
                    return (
                      <li key={first.directionRecordId + first.fromStopId}>
                        <strong>{networkLabel(first.networkCode)} {first.lineCode}</strong> · {stopNames.join(' → ')}
                        <small>{directionLabel(first.directionCode, first.directionStatus)} · {directionEvidenceLabel(first.directionMethod)}</small>
                        <small>{first.sourceStatus === 'verified' ? 'Ligne et direction vérifiées.' : 'Ligne ou direction encore candidate : validation requise.'}</small>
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
      <p className="candidate-bus-disclaimer">Ces parcours ne sont pas des horaires confirmés. Une correspondance candidate ne garantit pas un accès physique praticable. Les propositions confirmées et documentaires appartiennent à cette même recherche, avec des niveaux de preuve distincts.</p>
    </section>
  )
}

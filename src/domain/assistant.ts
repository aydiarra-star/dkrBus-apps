/**
 * Cerveau de l'assistant « mobilité » de Dakar Bus.
 *
 * Ce n'est pas un modèle de langage distant : c'est un moteur local à règles
 * branché sur (1) le réseau de référence TER/BRT (corridors.ts), (2) le
 * calculateur de correspondances (planner.ts) et (3) l'état réel des API
 * locales (publication, alertes). Il répond en langage naturel mais ne
 * fabrique jamais une donnée : ce qu'il ne sait pas, il le dit.
 */

import {
  BRT_STOPS,
  CORRIDOR_LINES,
  CORRIDOR_NETWORKS,
  TER_STOPS,
  getCorridorStop,
  haversineMeters,
  linesServingStop,
  searchCorridorStops,
  type CorridorNetworkId,
} from './corridors'
import { NETWORK_REFERENCE_DATA, OFFICIAL_REFERENCE_FREQUENCIES, formatFrequencyPeriod, formatSourceVerification } from './frequencies'
import { estimatedFrequencyReference, estimatedWaitMinutes } from './estimatedWaits'
import { answerMobilityKnowledge, busKnowledgeSummary, generalFareReply } from './mobilityKnowledge'
import { referentialKnowledgeSummary } from './referential'
import { getRemainingMinutes } from './truth'
import { formatPassageCountdown } from './headways'
import { describeLeg, formatMeters, planReferenceJourney, type PlannerEndpoint } from './planner'
import { compareReferenceJourneys, PRIORITY_LABELS } from './comparison'
import { priceRanking } from './journeyOptions'
import { fareStatusLabel } from './fares'
import { departureAdvice, extractMobilityIntent, routePreferencesFrom } from './intent'
import { placeBriefWithQuestion, placeQuestionReply, unroutablePairReply } from './placeMemory'
import { findPlaceMentions, isRouteQuestion, placeEndpoint, resolveJourneyEndpoints, unrecognizedPlaceNote, type PlaceScope } from './places'
import type { PlannerPriority } from './planner'

import { trafficInstant } from './trafficFreshness'

import type { PassengerLookup } from '../routing/answers'

export interface AssistantContext {
  /** Dated traveler service, shared with the route panel (separate from historical simulation). */
  passengerRoute?: PassengerLookup
  /** Un snapshot GTFS est publié et servi par l'API de lecture. */
  publishedAvailable: boolean
  /** L'API d'administration locale répond. */
  adminOnline: boolean
  /** Position explicite de l'usager (géolocalisation autorisée), jamais déduite. */
  userLocation?: { lat: number; lon: number; accuracyM?: number } | null
  /** Départ exact issu d'un horaire GTFS publié ; absent pour les seules fréquences de référence. */
  nextDepartureAt?: {
    network: 'brt' | 'ter'
    status: 'SCHEDULED'
    nextDepartureAt: string
    /** Provenance text for an exact trip selected from the published schedule. */
    routeDescription?: string
  } | null
  /** Résumé IA des alertes trafic autour de l'usager (français), alimenté par
   *  le pilier multisource de l'onglet Alertes. Quand il est absent ou périmé, le
   *  copilote refuse de reprendre une ancienne information trafic. */
  trafficSummaryFr?: string | null
  /** Version wolof du résumé, quand elle est disponible. */
  trafficSummaryWo?: string | null
  /** Date limite de la synthèse, bornée par la plus courte preuve source. */
  trafficSummaryValidUntil?: string | null
}

export interface AssistantJourney { origin: PlannerEndpoint; destination: PlannerEndpoint; tripId?: string }
export interface AssistantMessage {
  id: number
  role: 'user' | 'assistant'
  text: string
  /** Only set for a valid, positive countdown calculated from a scheduled departure. */
  countdownMinutes?: number
  journey?: AssistantJourney
}

function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’]/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

function includesAny(haystack: string, needles: readonly string[]): boolean {
  return needles.some((needle) => haystack.includes(needle))
}

function requestedFrequencyNetwork(text: string): 'brt' | 'ter' | null {
  const wantsBrt = includesAny(text, ['brt', 'b1', 'b2', 'b3', 'sunubrt', 'bus rapide'])
  const wantsTer = includesAny(text, ['ter', 'train', 'gare', 'express regional'])
  if (wantsBrt === wantsTer) return null
  return wantsBrt ? 'brt' : 'ter'
}

/** Countdown only when an exact scheduled departure was supplied by the caller. */
function scheduledRouteDescription(context: AssistantContext): string | null {
  const description = context.nextDepartureAt?.routeDescription?.trim()
  return description || null
}

export function getAssistantCountdownMinutes(question: string, context: AssistantContext, now = Date.now()): number | null {
  const text = normalize(question)
  if (!includesAny(text, ['dans combien', 'combien de temps', 'arrive', 'arriver', 'prochain', 'prochaine'])) return null
  const requestedNetwork = requestedFrequencyNetwork(text)
  const scheduled = context.nextDepartureAt
  if (!requestedNetwork || !scheduled || scheduled.network !== requestedNetwork || scheduled.status !== 'SCHEDULED') return null
  return getRemainingMinutes(scheduled.nextDepartureAt, now)
}

// « Où prendre le BRT ? », « où monter le TER », « où est le quai du BRT » :
// une demande de point d'embarquement, pas une demande d'itinéraire.
const BOARDING_ASK = /(?:\bou\b|\boù\b)[^?]{0,40}(?:prendre|monter|embarquer|attraper|trouver|est|se trouve)|(?:prendre|monter|embarquer)[^?]{0,24}(?:brt|ter|bus|dikk|tata|aftu)|(?:quai|voie|plate-?forme|borne d'arr[eê]t)/
const BOARDING_NETWORKS: readonly { id: CorridorNetworkId; words: readonly string[] }[] = [
  { id: 'brt', words: ['brt', 'sunubrt', 'bus rapide', 'b1'] },
  { id: 'ter', words: ['ter', 'train', 'gare express'] },
  { id: 'ddd', words: ['ddd', 'dakar dem dikk', 'dem dikk'] },
  { id: 'aftu_tata', words: ['aftu', 'tata'] },
]

/**
 * « Où prendre le BRT ? » — réponse de guichet : les points d'embarquement du
 * réseau, le plus proche si l'usager a autorisé la localisation, et la cadence
 * réellement publiée. Rien sur les quais physiques, l'information n'est pas dans
 * la mémoire : c'est dit au lieu d'être comblé.
 */
function whereToBoardReply(question: string, text: string, context: AssistantContext): string | null {
  if (!BOARDING_ASK.test(question.toLowerCase())) return null
  if (/\bquand\b|\b[aà] quelle heure\b/.test(text)) return null
  const networks = BOARDING_NETWORKS.filter((entry) => entry.words.some((word) => text.includes(word)))
  if (networks.length === 0) {
    return 'Précisez le réseau voulu : « où prendre le BRT ? », « où monter le TER ? », « où prendre un bus DDD ou TATA ? ». Je réponds sur les arrêts déclarés, pas sur un emplacement inventé.'
  }
  const blocks = networks.map(({ id }) => {
    const reference = CORRIDOR_NETWORKS[id]
    const lines = CORRIDOR_LINES.filter((line) => line.network === id)
    const termini = [...new Set(lines.flatMap((line) => [line.stopIds[0], line.stopIds[line.stopIds.length - 1]]).filter(Boolean))]
      .map((stopId) => getCorridorStop(stopId!)?.name ?? stopId!)
    // Arrêts distincts : deux lignes qui partagent un arrêt ne le comptent pas deux fois.
    const stopCount = new Set(lines.flatMap((line) => [...line.stopIds])).size
    const countLabel = id === 'brt'
      ? `${stopCount} points d’infrastructure référencés`
      : `${stopCount} arrêts déclarés`
    const frequency = id === 'brt' || id === 'ter'
      ? officialFrequencyAnswer(id)
      : (() => {
        const data = NETWORK_REFERENCE_DATA[id]
        return data
          ? `${data.operator} : Estimation ; service ${data.serviceStart}–${data.serviceEnd}.`
          : `${reference.operator} : fréquence par ligne non publiée dans cette mémoire.`
      })()
    const access = lines.length > 0
      ? `${lines.length} ligne${lines.length > 1 ? 's' : ''} de référence, ${countLabel} — accès et quai à vérifier.${termini.length > 0 ? ` Pôles principaux : ${termini.slice(0, 4).join(', ')}.` : ''}`
      : 'Aucun tracé de référence pour ce réseau : impossible d’indiquer un point d’embarquement précis.'
    // Arrêts du réseau seulement : le point le plus proche de l'usager peut
    // appartenir à un autre réseau, ce n'est pas une réponse à la question posée.
    const networkStops = [...new Set(lines.flatMap((line) => [...line.stopIds]))]
      .map((stopId) => getCorridorStop(stopId))
      .filter((stop): stop is NonNullable<typeof stop> => Boolean(stop))
    const nearby = context.userLocation
      ? networkStops
          .map((stop) => ({ stop, distanceM: haversineMeters({ lat: context.userLocation!.lat, lon: context.userLocation!.lon }, stop) }))
          .sort((a, b) => a.distanceM - b.distanceM)
          .slice(0, 2)
          .map((entry) => `${entry.stop.name} (à ${formatMeters(entry.distanceM)} à vol d’oiseau, accès non vérifié)`)
      : []
    const nearest = nearby.length > 0 ? `Le plus près de votre position : ${nearby.join(', ')}.` : ''
    return `• ${reference.label} — ${access}${nearest ? ` ${nearest}` : ''}\n${frequency}`
  })
  const asksQuai = /quai|voie|plate[- ]?forme|porte/.test(text)
  return [
    `Où embarquer — d’après le réseau de référence déclaré :\n${blocks.join('\n')}`,
    asksQuai
      ? 'Emplacement précis du quai ou de la porte : non intégré dans cette mémoire. Suivre le plan de la station ou demander au personnel de la station.'
      : 'Les arrêts sont ceux du référentiel déclaré ; aucun emplacement d’arrêt approximatif n’est ajouté. Vérifiez le service auprès des opérateurs avant de partir.',
    context.userLocation ? '' : 'Autorisez la localisation (ou donnez-moi votre point de départ) et j’indique l’arrêt du réseau le plus proche.',
  ].filter(Boolean).join('\n')
}


function brtPublishedFrequencyText(): string {
  const [weekday, sundayMorning, sundayAfternoon] = OFFICIAL_REFERENCE_FREQUENCIES.brt
  return [
    weekday ? `${weekday.headwayMinutes} min du lundi au samedi` : null,
    sundayMorning && sundayAfternoon
      ? `${sundayMorning.headwayMinutes} min de ${sundayMorning.serviceStart} à ${sundayMorning.serviceEnd}, puis ${sundayAfternoon.headwayMinutes} min de ${sundayAfternoon.serviceStart} à ${sundayAfternoon.serviceEnd} le dimanche et les jours fériés`
      : null,
  ].filter(Boolean).join(' ; ')
}

function officialFrequencyAnswer(network: 'brt' | 'ter'): string {
  const reference = NETWORK_REFERENCE_DATA[network]
  const source = network === 'brt' ? 'CETUD / SunuBRT' : 'TER / SETER'
  const verification = formatSourceVerification(reference.source)
  const information = reference.officialFrequencies.map(formatFrequencyPeriod).join('; ')
  if (network === 'brt') {
    const frequencies = brtPublishedFrequencyText()
    return `La fiche opérateur B1 annonce 21 stations entre la Préfecture de Guédiawaye et Papa Gueye Fall (21 stations desservies), de 06:00 à 21:00. Fréquences publiées : ${frequencies}. Le schéma réseau 2025 et le référentiel cartographique du projet présentent 23 points d’infrastructure sur B1 : cet écart n’est pas résolu. Les fréquences publiées ne constituent pas des heures de passage individuelles ni une position en temps réel. Source : ${source} (${reference.source.sourceUrl}). ${verification}.`
  }
  return `Le TER fonctionne selon des fréquences officielles de référence selon la période : ${information}. Source : ${source} (${reference.source.sourceUrl}). ${verification}. Il ne s’agit pas d’une information temps réel.`
}

function noReliableDepartureAnswer(network: 'brt' | 'ter'): string {
  const reference = NETWORK_REFERENCE_DATA[network]
  const source = network === 'brt' ? 'CETUD / SunuBRT' : 'TER / SETER'
  const verification = formatSourceVerification(reference.source)
  const frequency = network === 'brt'
    ? `les fréquences publiées de la ligne B1 du BRT (${brtPublishedFrequencyText()})`
    : 'les fréquences officielles de référence du TER, qui varient selon la période'
  return `Je connais ${frequency}, mais je ne dispose actuellement d’aucune heure de prochain passage fiable. Source : ${source} (${reference.source.sourceUrl}). ${verification}. Une fréquence seule ne permet pas de déduire un départ imminent.`
}

const OFFICIAL_CHANNELS =
  'Canaux officiels d’information voyageurs : SENTER/SETER (sentersa.sn), SunuBRT (sunubrt.sn), CETUD (cetud.sn) et Dakar Dem Dikk (demdikk.sn). Ces liens ne constituent pas une vérification du trafic actuel.'

/** Réponses communes au calcul d'itinéraire, quelle que soit la formulation. */
const CHEAPEST_REPLY =
  'Je ne peux pas classer les trajets par prix : les tarifs complets et vérifiés TER/BRT ne sont pas disponibles ici. Je peux comparer la durée, la marche ou les correspondances, pas inventer un coût.'

/**
 * Classement par prix, calculé sur les grilles publiées uniquement.
 * Le module `journeyOptions.priceRanking` refuse de produire un classement dès
 * qu'une ligne sans tarif déclaré (DDD, AFTU, TATA) entre dans la chaîne : la
 * réponse rapporte ce refus au lieu d'estimer un prix.
 */
function cheapestReply(origin: PlannerEndpoint, destination: PlannerEndpoint): string {
  const ranking = priceRanking(origin, destination)
  if (ranking.status === 'unavailable') {
    return `${ranking.reason} Je peux en revanche classer la durée, la marche et les correspondances, et afficher la part de tarif connue de chaque option.`
  }
  return `Classement par prix entre ${origin.label} et ${destination.label}, sur les seules options calculées dont tous les tarifs sont publiés :\n${ranking.lines.join('\n')}\n${ranking.note}`
}
const INVALID_ARRIVAL_REPLY =
  'Heure d’arrivée invalide : indiquez une heure de Dakar au format « avant 9 h » ou « avant 09:30 ». Aucun départ ne peut être conseillé sans heure valide.'

const HONEST_LIMIT =
  'Je raisonne sur les références officielles TER/BRT et les horaires GTFS publiés lorsqu’ils existent : aucune position de véhicule ni donnée temps réel. Pour DDD et AFTU, je consulte aussi des fiches de lignes et des points de passage textuels sourcés ; les fréquences par ligne et les correspondances bus ne sont pas validées.'

/** Extrait un couple (origine, destination) sans inférer une position actuelle. */
export function extractJourneyRequest(question: string, scope: PlaceScope = 'reference'): { origin: PlannerEndpoint; destination: PlannerEndpoint } | null {
  const intent = extractMobilityIntent(question, scope)
  if (intent?.origin && intent.destination) return { origin: intent.origin, destination: intent.destination }
  // Deux lieux calculables suffisent, même sans verbe de déplacement.
  const resolved = resolveJourneyEndpoints(question, scope)
  const origin = resolved?.origin ? placeEndpoint(resolved.origin) : null
  const destination = resolved?.destination ? placeEndpoint(resolved.destination) : null
  return origin && destination ? { origin, destination } : null
}

export interface JourneyReplyOptions {
  priority: PlannerPriority
  compare: boolean
  /** Minutes après minuit (heure de Dakar) ; null si aucune heure demandée. */
  arrivalMinutes: number | null
  tomorrow: boolean
  now: number
}

/**
 * Itinéraire calculé, partagé par le moteur de réponses et le copilote : une
 * seule composition pour un même calcul, qu'il vienne d'une phrase libre, d'un
 * suivi de conversation ou de la mémoire des lieux.
 */
export function journeyReply(
  origin: PlannerEndpoint,
  destination: PlannerEndpoint,
  options: JourneyReplyOptions,
): string {
  const { priority, compare, arrivalMinutes, tomorrow, now } = options
  if (compare || priority !== 'fastest') {
    const comparison = compareReferenceJourneys(origin, destination)
    if (!comparison.ok) return comparison.message
    // Un classement par prix ne peut pas être promis sans grilles complètes :
    // le critère retenu reste le plus rapide calculé, et le motif est dit plus bas.
    const criterion = priority === 'lowestFare' ? 'fastest' : priority
    const chosen = comparison.options.find((option) => option.priority === comparison.bestBy[criterion]) ?? comparison.options[0]
    const alternatives = comparison.options.map((option, index) =>
      `• Option ${index + 1} (${option.result.boardedLines.join(' + ') || 'à pied'}) : environ ${option.result.totalMinutes} min, ${formatMeters(option.result.totalWalkM)} de marche, ${option.result.transfers} correspondance(s), ${fareStatusLabel(option.result.fare)} (grilles publiées).`).join('\n')
    const advice = arrivalMinutes === null ? '' : `\n${departureAdvice(arrivalMinutes, chosen.result.totalMinutes, now, tomorrow)}`
    return `Copilote · ${origin.label} → ${destination.label}. ${PRIORITY_LABELS[priority]} : option ${comparison.options.indexOf(chosen) + 1}.\n${alternatives}\n${comparison.options.length === 1 ? 'Une seule option distincte est calculable. ' : ''}Classement parmi ces options calculées. Données : réseau de référence (TER, BRT et arrêts DDD/AFTU/TATA enregistrés), marche et attente estimées, sans horaires de passage ni temps réel. Les prix affichés sont une somme de tickets d’après les grilles publiées, jamais un billet combiné.${advice} Ouvrez Trajet pour voir le détail, le tarif et l’aller-retour.`
  }
  const outcome = planReferenceJourney(origin, destination)
  if (!outcome.ok) return outcome.message
  const steps = outcome.legs.map((leg) => `• ${describeLeg(leg)}`).join('\n')
  const advice = arrivalMinutes === null ? '' : `\n${departureAdvice(arrivalMinutes, outcome.totalMinutes, now, tomorrow)}`
  const uncertainty = outcome.uncertaintyMinutes > 0 ? ` (marge ±${outcome.uncertaintyMinutes} min)` : ''
  return `Itinéraire de référence ${origin.label} → ${destination.label} — environ ${outcome.totalMinutes} min${uncertainty}, ${outcome.transfers} correspondance${outcome.transfers > 1 ? 's' : ''}, ${formatMeters(outcome.totalWalkM)} de marche, ${fareStatusLabel(outcome.fare)} :\n${steps}\n${outcome.limitation}${outcome.fare.note ? `\nTarif : ${outcome.fare.note}` : ''}${advice}`
}

export function answerAssistant(question: string, context: AssistantContext, now = Date.now()): string {
  const text = normalize(question)
  if (!text) return 'Posez-moi une question sur les transports de Dakar : arrêts BRT, gares TER, itinéraires, fréquences ou perturbations.'

  const knowledge = answerMobilityKnowledge(question)
  if (knowledge) return knowledge.text

  // La mémoire embarquée reste consultable sans API ni fichier GTFS.
  if (includesAny(text, ['memoire', 'base de connaissances', 'quels reseaux', 'toutes les mobilites'])) {
    return `Ma base de connaissances est embarquée : aucun import GTFS n’est nécessaire pour la consulter.\n${referentialKnowledgeSummary()}\n${busKnowledgeSummary()}`
  }


  // 1) Salutations et aide. Une salutation qui porte une demande réelle
  //    (« bonjour, je suis à Rufisque… ») est traitée comme une demande.
  const greeted = /^(bonjour|bonsoir|salut|coucou|bonjour dakarbus)/.test(text)
  if ((greeted && !isRouteQuestion(question) && findPlaceMentions(question).length === 0) || text.length <= 3) {
    return `Bonjour ! Décrivez votre déplacement comme vous le parlez — « je suis à Keur Mbaye Fall, comment aller à Dakar ? » — : je repère vos lieux, je choisis le mode le plus adapté (TER, BRT, lignes DDD/AFTU documentées) et je calcule l’itinéraire avec les correspondances. Je connais les ${BRT_STOPS.length} stations du BRT, les ${TER_STOPS.length} gares du TER et les fiches de lignes DDD/AFTU. ${HONEST_LIMIT}`
  }
  if (includesAny(text, ['aide', 'qui es tu', 'que sais tu', 'capable', 'comment ca marche'])) {
    return `Je peux :
• Comprendre une phrase libre (« je suis à Parcelles Assainies, je voudrais aller à Diamniadio ») et en déduire départ, destination et itinéraire ;
• Lister les ${BRT_STOPS.length} stations BRT ou les ${TER_STOPS.length} gares TER (« liste des stations BRT ») ;
• Dire si un lieu est desservi, par quel mode et avec quelles correspondances (« Parcelles Assainies », « Rufisque ») ;
• Calculer un itinéraire multimodal (« trajet de Petersen à Rufisque ») ;
• Comparer durée, marche ou correspondances (« compare les trajets de Guédiawaye à Rufisque, moins de marche »), estimer un départ pour une heure d’arrivée sans garantir le service ;
• Donner les fréquences et tarifs de référence publiés ;
• Faire le point honnêtement sur les perturbations et l’état des données.
${HONEST_LIMIT}`
  }

  // 2) Langage naturel : intention de déplacement puis calculateur de référence.
  const scope = context.passengerRoute ? 'passenger' : 'reference'
  const intent = extractMobilityIntent(question, scope)
  if (intent) {
    if (!intent.originPlace && !intent.destinationPlace) {
      const unknown = unrecognizedPlaceNote(question, scope)
      const recall = 'Donnez-moi un lieu déclaré — « je suis à Keur Mbaye Fall, je vais à Dakar » — : je préfère le dire plutôt qu’inventer un trajet.'
      return unknown
        ? `${unknown} ${recall}`
        : `Ni votre départ ni votre destination ne sont reconnus dans la mémoire des lieux (${TER_STOPS.length} gares TER, ${BRT_STOPS.length} stations BRT et les lieux des fiches DDD/AFTU). ${recall}`
    }
    if (context.passengerRoute && intent.origin && intent.destination) return context.passengerRoute(intent.origin, intent.destination, question, 'fr').text
    if (intent.priority === 'cheapest') {
      return intent.origin && intent.destination
        ? cheapestReply(intent.origin, intent.destination)
        : `Pour classer par prix, il me faut un départ et une destination reconnus. ${CHEAPEST_REPLY}`
    }
    if (intent.arrivalRequested && intent.arrivalMinutes === null) return INVALID_ARRIVAL_REPLY
    if (intent.origin && intent.destination) {
      return journeyReply(intent.origin, intent.destination, {
        priority: intent.priority,
        compare: intent.compare,
        arrivalMinutes: intent.arrivalMinutes,
        tomorrow: intent.tomorrow,
        now,
      })
    }
    // Un lieu cité et inconnu est nommé : l'usager l'a écrit, la réponse le
    // reprend au lieu de l'ignorer.
    const unknown = unrecognizedPlaceNote(question, scope)
    // Deux lieux reconnus mais au moins un non calculable (fiche bus) : tout
    // ce qui est documenté est donné, rien n'est complété à la place de
    // l'opérateur.
    if (intent.originPlace && intent.destinationPlace) {
      const pair = unroutablePairReply(intent.originPlace, intent.destinationPlace, Boolean(context.passengerRoute))
      return unknown ? `${unknown}\n${pair}` : pair
    }
    // Un seul lieu : la fiche du lieu d'abord — avec un itinéraire réellement
    // calculé depuis le pôle central — puis une question courte. Jamais une
    // phrase toute faite qui ignorerait ce que l'usager vient d'écrire.
    const known = intent.destinationPlace ?? intent.originPlace!
    const missing = intent.destinationPlace ? 'origin' : 'destination'
    const brief = placeBriefWithQuestion(known, missing, { arrivalRequested: intent.arrivalRequested, documentaryOnly: Boolean(context.passengerRoute) })
    return unknown ? `${unknown}\n${brief}` : brief
  }

  // 3) Prochain départ / fréquence officielle de référence.
  const wantsBrt = includesAny(text, ['brt', 'b1', 'b2', 'b3', 'sunubrt', 'bus rapide'])
  const wantsTer = includesAny(text, ['ter', 'train', 'gare', 'express regional'])
  const asksFrequency = includesAny(text, ['prochain', 'prochaine', 'bientot', 'attente', 'frequence', 'passage', 'passe', 'cadence', 'dans combien', 'combien de temps', 'arrive'])
  // « Quand prendre le BRT ? » est une question de cadence, pas de point
  // d'embarquement : le mot interrogatif seul ne suffit pas, il faut qu'un
  // réseau soit nommé.
  const asksWhenToTake = /\bquand\b/.test(text) && (wantsBrt || wantsTer || includesAny(text, ['bus', 'dikk', 'tata', 'aftu', 'ddd']))
  if (asksFrequency || asksWhenToTake) {
    const destinationStops = searchCorridorStops(question.replace(/.*?(vers|pour|a|à|jusqu'a|jusqu à)\s+/i, ''))
    const target = destinationStops[0]
    const serving = target ? linesServingStop(target.id) : []
    const targetLine = target && serving.length > 0 ? `${target.name} est desservi par ${serving.map((line) => line.shortName).join(' et ')}. ` : ''
    const requestedNetwork = requestedFrequencyNetwork(text)
    const unknownFrequencyNetwork = includesAny(text, ['ddd', 'dakar dem dikk'])
      ? NETWORK_REFERENCE_DATA.ddd
      : includesAny(text, ['aftu', 'tata']) ? NETWORK_REFERENCE_DATA.aftu_tata : null
    if (unknownFrequencyNetwork) {
      const counts = unknownFrequencyNetwork.id === 'ddd'
        ? `${unknownFrequencyNetwork.lineCount} lignes et ${unknownFrequencyNetwork.vehicleCount} bus`
        : `${unknownFrequencyNetwork.lineCount} lignes, ${unknownFrequencyNetwork.vehicleCount?.toLocaleString('fr-FR')} bus et ${unknownFrequencyNetwork.gieCount} GIE`
      const wait = estimatedWaitMinutes(unknownFrequencyNetwork.id, now)
      const frequency = estimatedFrequencyReference(unknownFrequencyNetwork.id)
      const serviceWindow = unknownFrequencyNetwork.id === 'ddd' ? unknownFrequencyNetwork.serviceWindow : `${unknownFrequencyNetwork.serviceStart}–${unknownFrequencyNetwork.serviceEnd}`
      return `${unknownFrequencyNetwork.operator} : ${counts}, service ${serviceWindow}. ${frequency ? `${frequency}. ` : ''}Estimation : ${wait === null ? 'service fermé' : `${wait} min d’attente moyenne`}.`
    }
    if (requestedNetwork) {
      const wantsNext = includesAny(text, ['prochain', 'prochaine', 'dans combien', 'combien de temps', 'arrive', 'arriver', 'attente'])
      if (wantsNext) {
        const minutes = getAssistantCountdownMinutes(question, context, now)
        if (minutes !== null) {
          const label = requestedNetwork === 'brt' ? 'BRT' : 'TER'
          const departure = scheduledRouteDescription(context)
          const trip = departure ? `La course ${departure} est programmée` : `Le prochain ${label} est prévu`
          return `${targetLine}${trip} dans ${formatPassageCountdown(minutes)} selon un horaire théorique déclaré. Ce n’est pas une information temps réel.`
        }
        return `${targetLine}${noReliableDepartureAnswer(requestedNetwork)}`
      }
      return `${targetLine}${officialFrequencyAnswer(requestedNetwork)}`
    }

    const frequencies = [
      officialFrequencyAnswer('brt'),
      officialFrequencyAnswer('ter'),
    ].join('\n')
    const ddd = NETWORK_REFERENCE_DATA.ddd
    const aftuTata = NETWORK_REFERENCE_DATA.aftu_tata
    const unknownFrequencyNetworks = [
      `• DDD : ${ddd.lineCount} lignes, ${ddd.vehicleCount} bus, ${ddd.serviceWindow} ; ${estimatedFrequencyReference('ddd')} ; Estimation ${estimatedWaitMinutes('ddd', now) ?? '—'} min.`,
      `• AFTU / TATA : ${aftuTata.lineCount} lignes, ${aftuTata.vehicleCount?.toLocaleString('fr-FR')} bus, ${aftuTata.gieCount} GIE, ${aftuTata.serviceStart}–${aftuTata.serviceEnd} ; ${estimatedFrequencyReference('aftu_tata')} ; Estimation ${estimatedWaitMinutes('aftu_tata', now) ?? '—'} min.`,
    ].join('\n')
    return `${frequencies}\n${unknownFrequencyNetworks}`
  }

  // 3b) Point d'embarquement demandé (« Où prendre le BRT ? », « Fan la … » en
  //     wolof est traité par le module de langue) : réponse sur les arrêts
  //     déclarés, jamais sur un quai inventé.
  const boarding = whereToBoardReply(question, text, context)
  if (boarding) return boarding

  // 4) Desserte d'un lieu.
  const desserte = /(?:est[- ]ce que|va[- ]t[- ]il|dessert|passe[- ]t[- ]il|s?arr[eê]te).*/.test(text) || includesAny(text, ['va a ', 'aller a ', 'jusqu a '])
  if (desserte) {
    const stops = searchCorridorStops(question)
    if (stops.length > 0) {
      const stop = stops[0]
      const lines = linesServingStop(stop.id)
      return `${stop.name} est desservi par ${lines.map((line) => `${line.shortName} (${CORRIDOR_NETWORKS[line.network].label})`).join(', ')}${stop.note ? ` — ${stop.note}` : ''}. Position et correspondances sont visibles sur l’onglet Explorer (couche « Réseau de référence »).`
    }
    return 'Ce lieu n’est ni une gare TER ni une station BRT du réseau de référence. Les fiches documentaires DDD/AFTU ne permettent pas de garantir ici un arrêt ni une fréquence par ligne ; je préfère le dire plutôt que deviner.'
  }

  // 5) Listes et comptes.
  if (includesAny(text, ['liste', 'quelles sont', 'quels sont', 'combien', 'enumerer', 'toutes les stations', 'toutes les gares'])) {
    if (wantsBrt && !wantsTer) {
      return `La ligne B1 de SunuBRT dessert 21 stations entre la Préfecture de Guédiawaye et Papa Gueye Fall (Petersen). Le référentiel cartographique du projet contient 23 points d’infrastructure, mais la fiche opérateur ne nomme pas les deux points qui ne sont pas dans la desserte active. Je ne présente donc pas ces 23 points comme une liste validée des stations voyageurs. Source : ${NETWORK_REFERENCE_DATA.brt.source.sourceUrl}.`
    }
    if (includesAny(text, ['ddd', 'dakar dem dikk'])) {
      const reference = NETWORK_REFERENCE_DATA.ddd
      return `${reference.operator} (${reference.shortName}) : ${reference.lineCount} lignes, ${reference.vehicleCount} bus, service ${reference.serviceWindow}. ${estimatedFrequencyReference('ddd')}. Estimation : ${estimatedWaitMinutes('ddd', now) ?? '—'} min d’attente moyenne.`
    }
    if (includesAny(text, ['aftu', 'tata'])) {
      const reference = NETWORK_REFERENCE_DATA.aftu_tata
      return `${reference.operator} : ${reference.lineCount} lignes, ${reference.vehicleCount?.toLocaleString('fr-FR')} bus, ${reference.gieCount} GIE, service ${reference.serviceStart}–${reference.serviceEnd}. ${estimatedFrequencyReference('aftu_tata')}. Estimation : ${estimatedWaitMinutes('aftu_tata', now) ?? '—'} min d’attente moyenne.`
    }
    if (wantsTer && !wantsBrt) {
      return `Les ${TER_STOPS.length} gares et haltes du TER, de Dakar à AIBD :
${TER_STOPS.map((stop, index) => `${index + 1}. ${stop.name}${stop.note ? ` — ${stop.note}` : ''}`).join('\n')}
Fréquences officielles de référence : ${OFFICIAL_REFERENCE_FREQUENCIES.ter.map(formatFrequencyPeriod).join('; ')}. Source : TER / SETER (${NETWORK_REFERENCE_DATA.ter.source.sourceUrl}). ${formatSourceVerification(NETWORK_REFERENCE_DATA.ter.source)}.`
    }
    return `Le réseau de référence couvre :
• TER — ${TER_STOPS.length} gares, Dakar ↔ AIBD (${CORRIDOR_NETWORKS.ter.operator}) ;
• BRT — 21 stations de service annoncées, Petersen ↔ Préfecture de Guédiawaye (${CORRIDOR_NETWORKS.brt.operator}) ; noms des 21 arrêts à raccorder au référentiel.
Demandez-moi « liste des stations BRT » ou « liste des gares TER » pour le détail.`
  }

  // 6) Tarifs de référence.
  if (includesAny(text, ['tarif', 'prix', 'ticket', 'combien coute', 'payer', 'carte sama'])) {
    return generalFareReply()
  }

  // 7) Horaires / amplitude.
  if (includesAny(text, ['horaire', 'heure', 'ouvre', 'ferme', 'amplitude', 'matin', 'soir', 'nuit'])) {
    return `Amplitudes et fréquences officielles de référence :
• BRT B1 : 06:00–21:00 ; ${OFFICIAL_REFERENCE_FREQUENCIES.brt.map(formatFrequencyPeriod).join('; ')} ; 21 stations desservies. Source SunuBRT (${NETWORK_REFERENCE_DATA.brt.source.sourceUrl}). ${formatSourceVerification(NETWORK_REFERENCE_DATA.brt.source)}.
• TER : ${OFFICIAL_REFERENCE_FREQUENCIES.ter.map(formatFrequencyPeriod).join('; ')} ; source TER / SETER (${NETWORK_REFERENCE_DATA.ter.source.sourceUrl}). ${formatSourceVerification(NETWORK_REFERENCE_DATA.ter.source)}.
Une fréquence ne donne pas l’heure du prochain passage : aucun départ individuel ni temps réel n’est déduit de ces références.`
  }

  // 8) Perturbations / alertes / bouchons — connecté au résumé IA de
  //    l'onglet Alertes (géolocalisation + sources multisources).
  const trafficAsk = includesAny(text, [
    'perturbation', 'panne', 'greve', 'retard', 'probleme', 'incident',
    'alerte', 'information trafic', 'trafic', 'bouchon', 'embouteillage',
    'circulation', 'ralentissement', 'boul ma dige', 'ndaw',
  ])
  const asksCurrentRoute = includesAny(text, ['mon trajet', 'sur mon trajet', 'actuel', 'maintenant', 'autour de moi', 'ci ma wet', 'ci sa wet'])
  if (trafficAsk || asksCurrentRoute) {
    const validUntil = trafficInstant(context.trafficSummaryValidUntil)
    if (context.trafficSummaryFr && validUntil !== null && validUntil > now) {
      const prefix = asksCurrentRoute
        ? 'Sur votre trajet actuel / autour de vous : '
        : 'Voici l’état du trafic autour de vous : '
      return `${prefix}${context.trafficSummaryFr}${context.trafficSummaryWo ? `\n\n(Wolof · ${context.trafficSummaryWo})` : ''}`
    }
    return `Je n’ai aucune alerte vérifiable à afficher : aucune synthèse trafic récente n’est disponible dans ce contexte, et l’absence d’alerte ne signifie pas que le service est normal. ${OFFICIAL_CHANNELS}${context.adminOnline ? ' Une API joignable ne garantit pas que les flux trafic soient configurés et vérifiés.' : ''} Activez le GPS dans l’onglet Alertes pour activer la détection des arrêts à proximité.`
  }

  // 9) État des données / gouvernance.
  if (includesAny(text, ['donnees', 'source', 'publie', 'publication', 'gouvernance', 'snapshot', 'api'])) {
    return `État réel du système : ${context.publishedAvailable ? 'un snapshot GTFS est publié et servi par l’API de lecture.' : 'aucun snapshot GTFS n’est publié : les API répondent NOT_PUBLISHED pour les données de transport.'} ${context.adminOnline ? 'L’API de gouvernance locale est en ligne (onglet Paramètres, console technique).' : 'L’API de gouvernance locale ne répond pas : démarrez-la avec npm run admin:api.'} Le réseau de référence TER/BRT affiché dans l’onglet Explorer est une couche distincte, clairement étiquetée, issue de sources publiques (Sen TER, CETUD/SunuBRT, OpenStreetMap) — pas un flux opérateur validé.`
  }

  // 10) Mémoire des lieux : un lieu cité reçoit une fiche complète (mode le
  //     plus adapté, correspondances, itinéraire calculé depuis le pôle
  //     central), sans redemander ce que le message a déjà dit.
  const mentions = findPlaceMentions(question, scope)
  if (mentions.length > 0) {
    const resolved = resolveJourneyEndpoints(question, scope)
    const origin = resolved?.origin ? placeEndpoint(resolved.origin) : null
    const destination = resolved?.destination ? placeEndpoint(resolved.destination) : null
    if (origin && destination) {
      // Deux lieux calculables : l'itinéraire est proposé directement, même
      // sans verbe de déplacement (« Keur Mbaye Fall Dakar »), avec les mêmes
      // critères que pour une phrase complète.
      if (context.passengerRoute) return context.passengerRoute(origin, destination, question, 'fr').text
      const preferences = routePreferencesFrom(question)
      if (preferences.priority === 'cheapest') return cheapestReply(origin, destination)
      if (preferences.arrivalRequested && preferences.arrivalMinutes === null) return INVALID_ARRIVAL_REPLY
      return journeyReply(origin, destination, {
        priority: preferences.priority,
        compare: preferences.compare,
        arrivalMinutes: preferences.arrivalMinutes,
        tomorrow: preferences.tomorrow,
        now,
      })
    }
    if (resolved?.origin && resolved?.destination) {
      return unroutablePairReply(resolved.origin, resolved.destination, Boolean(context.passengerRoute))
    }
    const missing = resolved?.destination ? 'origin' : resolved?.origin ? 'destination' : null
    return placeQuestionReply(mentions[0].place, missing, Boolean(context.passengerRoute))
  }

  // 11) Recherche d'arrêt simple.
  const stops = searchCorridorStops(question)
  if (stops.length > 0) {
    const stop = stops[0]
    const lines = linesServingStop(stop.id)
    const network = CORRIDOR_NETWORKS[lines[0]?.network ?? (stop.id.startsWith('ter') ? 'ter' : 'brt')]
    return `${stop.name} — ${network.label}, ${network.operator}. Desservi par ${lines.map((line) => line.shortName).join(', ') || 'aucune ligne de référence'}. ${stop.note ? `${stop.note}. ` : ''}Demandez « je suis à … , je vais vers ${stop.name} » pour un itinéraire multimodal.`
  }

  return `Je n’ai pas reconnu cette demande dans mes données de référence — et je préfère le dire plutôt que d’inventer. ${HONEST_LIMIT} Parlez-moi comme à un guichetier : « je suis à Keur Mbaye Fall, comment aller à Dakar ? », « liste des stations BRT », « le TER va-t-il à Rufisque ? ».`
}

import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react'
import {
  AlertTriangle,
  Anchor,
  ArrowDownUp,
  ArrowRight,
  Bell,
  BookOpen,
  Bot,
  BusFront,
  ChevronDown,
  CircleAlert,
  Clock3,
  Compass,
  Database,
  FileCheck2,
  Footprints,
  History,
  Home,
  Briefcase,
  Info,
  Lock,
  Layers3,
  LocateFixed,
  MapPin,
  Megaphone,
  Minus,
  Moon,
  Plus,
  RefreshCw,
  Route as RouteIcon,
  ScrollText,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  TrainFront,
  X,
} from 'lucide-react'
import { TransitMap, type Coordinates, type RoutePointKey, type UserLocation } from './components/TransitMap'
import { useViewportLock } from './components/useViewportLock'
import { useTrafficAlerts } from './components/useTrafficAlerts'
import { useCommunityReports } from './components/useCommunityReports'
import { useTrafficNotifications } from './components/useTrafficNotifications'
import { assessStreetReport, rankStreetReports, relevantStreetReports, communityDisplayAlert, communityAwareTrafficSummary, nextCommunityExpiry, trafficEmptyState } from './domain/communityTraffic'
import { TRAFFIC_ALERT_TTL_MS } from './domain/trafficFreshness'
import { nextTrafficExpiry } from './domain/trafficFeed'
import { AssistantChat } from './components/AssistantChat'
import { MobilityBadge, MobilityText } from './components/MobilityBadge'
import { usePassageClock } from './components/PassageClock'
import { PassBiCountdownBoard, PassBiNetworkCountdown } from './components/PassBiCountdownBoard'
import { PassageArcs } from './components/PassageArcs'
import { publicPassengerText } from './domain/publicText'
import type { ExplorerBusEdition } from './components/EstimatedLineScheduleBoard'

// The large bus timetable panel is downloaded only when DDD/AFTU is opened.
const BusLineScheduleBoard = lazy(() => import('./components/EstimatedLineScheduleBoard').then(({ BusLineScheduleBoard }) => ({ default: BusLineScheduleBoard })))
const CandidateBusPlannerPanel = lazy(() => import('./components/CandidateBusPlannerPanel').then(({ CandidateBusPlannerPanel }) => ({ default: CandidateBusPlannerPanel })))
import { isMaritimeServiceFinished, MaritimeFerryBoard, MaritimeFerrySummary } from './components/MaritimeFerryBoard'
import { VerifiedJourneys, type ChooseSection } from './components/VerifiedJourneys'
import { calculateRoadRoute, parseRoadRouteQuery } from './domain/roadRouting'
import { HistoricalPlanner } from './components/HistoricalPlanner'
import { SettingsPreferences } from './components/SettingsPreferences'
import { passengerLookup } from './routing/answers'
import { usePassengerNetwork } from './components/usePassengerNetwork'
import { planDakarJourney, type DakarEndpoint, type DakarOutcome } from './routing/dakar'
import { collectRouteResultGroups, publishedDirectRouteResults } from './routing/routeResults'
import { candidateBusRequestIdentity } from './routing/candidateBusPresentation'
import type { CandidateBusPlan } from './routing/candidateBusTopology'
import { mapBusSection, mapItinerary, tripSummary } from './routing/presentation'
import { endpointOf } from './routing/placeConnections'
import { resolveEndpointCandidates, toDakarEndpoint } from './routing/endpointResolution'
import { accessRadiusOf, walkSpeedOf } from './domain/assumptions'
import { accessibilityStyle, getPreferences, updatePreferences, usePreferences, type Preferences } from './domain/preferences'
import { speak, speechSynthesisSupported } from './domain/speech'
import { offlinePackState, saveOfflinePack } from './domain/offlinePack'
import { StopCombobox } from './components/StopCombobox'
import { StreetReportPanel } from './components/StreetReportPanel'
import { answerAssistant, type AssistantContext } from './domain/assistant'
import {
  AFTU_STOPS,
  BRT_STOPS,
  CORRIDOR_LINES,
  CORRIDOR_NETWORKS,
  DAKAR_REGION_BOUNDS,
  DDD_STOPS,
  TATA_STOPS,
  TER_STOPS,
  haversineMeters,
  getCorridorStop,
  linesServingStop,
  searchCorridorStops,
  networkLabelOf,
  type CorridorStop,
} from './domain/corridors'
import {
  NEARBY_MOBILITY_KIND,
  isWithinWalkingLimit,
  absentNearbyLabel,
  absentNearbyNetworks,
  detectNearbyMobilities,
  groupNearbyMobilities,
} from './domain/nearbyMobilities'
import {
  declaredClockLabel,
  formatJourneyDate,
  journeyRouteLabel,
  parseJourneysPayload,
  walkSummary,
  type Journey,
  type JourneySearch,
} from './domain/journeys'
import type { PlannerEndpoint } from './domain/planner'
import { NETWORK_SOURCES, type NetworkId, type NetworkSource } from './domain/network'
import { MOBILITY_IDS, isMobilityId, mobilityFromLabel, mobilityFromStopId, type MobilityId } from './domain/mobilityColors'
import { NETWORK_REFERENCE_DATA, formatFrequencyPeriod } from './domain/frequencies'
import { formatPassageCountdown, nextCountdownTickDelay, nextReferencePassage, type NextPassage } from './domain/headways'
import { getServiceDisplayState, serviceDisplayLabel, serviceWindowForDay, type ServiceDisplayState, type ServiceDisplayStatus } from './domain/serviceStatus'
import { isSenegalPublicHoliday } from './domain/senegalPublicHolidays'
import { estimatedFrequencyReference, estimatedWaitMinutes } from './domain/estimatedWaits'
import { boardLinesForNetwork, buildStationBoard, type StationBoard } from './domain/stationBoard'
import { buildStopIndex, type StopOption } from './domain/stops'
import { buildDocumentaryStopOptions } from './routing/documentaryStops'
import {
  createStreetReport,
  isReportExpired,
  readStreetReports,
  removeStreetReport,
  writeStreetReports,
  streetReportExpiresAt,
  STREET_REPORT_TTL_MINUTES,
  STREET_REPORT_STORAGE_KEY,
  type StreetReport,
  type StreetReportDraft,
} from './domain/streetReports'
import {
  formatDistanceMeters,
  proximityLabel,
  rankAlerts,
  relevantAlerts,
  trafficCheckedAtLabel,
  ALERT_PROXIMITY_RADIUS_M,
  type RankedAlert,
  type TrafficSummaryContext,
} from './domain/trafficAlerts'
import { getRemainingMinutes } from './domain/truth'
import { isValidLatLng, readJsonBody, timedRequest } from './domain/http'
import { ConsolePanel } from './Console'
import {
  describeRouteType,
  formatDistance,
  isCurrentSnapshot,
  parseNetworkPayload,
  parseRoutesPayload,
  parseStopDetailPayload,
  parseStopsPayload,
  publicationStatusLabel,
  publishedValidityLabel,
  routeDisplayName,
  type PublishedNetwork,
  type PublishedRoute,
  type PublishedStop,
  type PublishedStopDetail,
} from './domain/published'
import {
  GOVERNANCE_STAGES,
  REQUIRED_ATTESTATIONS,
  formatTimestamp,
  integrityLabel,
  parseCatalogPayload,
  parsePipelinePayload,
  reviewStatusLabel,
  summarizeCatalog,
  validityStatusLabel,
  type CatalogDataset,
  type PipelineSummary,
} from './domain/review'
import './App.css'

/** Quatre piliers fonctionnels, un rôle exclusif par onglet. */
type TabId = 'explore' | 'route' | 'alerts' | 'settings'
type GovernanceStatus = 'idle' | 'loading' | 'ready' | 'offline'
type PublishedStatus = 'idle' | 'loading' | 'ready' | 'error'
type DestinationShortcutId = 'home' | 'work' | 'address'

interface GovernanceState {
  status: GovernanceStatus
  datasets: CatalogDataset[]
  pipeline: PipelineSummary | null
  error: string | null
}

interface PublishedState {
  status: PublishedStatus
  network: PublishedNetwork | null
  error: string | null
}

interface NearbyState {
  status: PublishedStatus
  stops: PublishedStop[]
  radius: number
  error: string | null
}

interface LinesState {
  status: PublishedStatus
  routes: PublishedRoute[]
  error: string | null
}

interface StopSearchState {
  status: PublishedStatus
  query: string
  stops: PublishedStop[]
  error: string | null
}

interface JourneyState {
  status: PublishedStatus
  search: JourneySearch | null
  error: string | null
  errorCode: string | null
  snapshotNotice?: string
}

const IDLE_JOURNEY: JourneyState = { status: 'idle', search: null, error: null, errorCode: null }
type GpsState = 'idle' | 'loading' | 'ready' | 'denied' | 'error'
type ThemeMode = 'light' | 'dark'
type MapPoint = DakarEndpoint & { label: string }
type CandidateEndpointSelection = { kind?: 'documentary' | 'reference' | 'published' | 'map'; stopId?: string; label?: string; lat?: number; lng?: number }
type RouteFavorite = { id: string; point: MapPoint; savedAt: number }
type RouteHistoryItem = { id: string; origin: MapPoint; destination: MapPoint; searchedAt: number }

const SAVED_DESTINATIONS_KEY = 'dakar-bus:destinations'
const ROUTE_FAVORITES_KEY = 'dakar-bus:route-favorites'
const ROUTE_HISTORY_KEY = 'dakar-bus:route-history'
const THEME_STORAGE_KEY = 'dakar-bus:theme'

/** Le stockage local peut être refusé (navigation privée) : rien ne doit casser. */
function safeLocalStorage(): Storage | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

/**
 * Retour haptique léger pour les micro-interactions sur mobile compatible.
 * Le réglage « Vibrations de confirmation » des Paramètres est lu ici : sans
 * cela, l'interrupteur afficherait un état que l'application n'appliquerait pas.
 */
function triggerHaptic(durationMs = 10) {
  try {
    if (!getPreferences().accessibility.haptics) return
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(durationMs)
    }
  } catch {
    // Non pris en charge : silencieux.
  }
}

function readInitialTheme(): ThemeMode {
  try {
    const stored = safeLocalStorage()?.getItem(THEME_STORAGE_KEY)
    if (stored === 'dark' || stored === 'light') return stored
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    }
  } catch {
    // Fallback au thème clair par défaut.
  }
  return 'light'
}
const DESTINATION_SHORTCUTS: {
  id: DestinationShortcutId
  label: string
  goLabel: string
  setupLabel: string
  icon: typeof Home
}[] = [
  { id: 'home', label: 'Maison', goLabel: 'Rentrer à la maison', setupLabel: 'Définir la maison sur la carte', icon: Home },
  { id: 'work', label: 'Boulot', goLabel: 'Aller au boulot', setupLabel: 'Définir le boulot sur la carte', icon: Briefcase },
  { id: 'address', label: 'Adresse', goLabel: 'Aller à l’adresse enregistrée', setupLabel: 'Définir une adresse sur la carte', icon: MapPin },
]

function readStoredMapPoint(value: unknown): MapPoint | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const point = value as Record<string, unknown>
  if (!isValidLatLng(point.lat, point.lng) || typeof point.label !== 'string' || !point.label.trim()) return null
  return {
    lat: point.lat as number, lng: point.lng as number, label: point.label.slice(0, 120),
    ...(typeof point.snapshotId === 'string' ? { snapshotId: point.snapshotId } : {}),
    ...(typeof point.stopId === 'string' ? { stopId: point.stopId } : {}),
    ...(typeof point.landmarkId === 'string' ? { landmarkId: point.landmarkId } : {}),
    ...(point.kind === 'stop' || point.kind === 'map' ? { kind: point.kind } : {}),
  }
}

function readRouteFavorites(): RouteFavorite[] {
  try {
    const parsed: unknown = JSON.parse(safeLocalStorage()?.getItem(ROUTE_FAVORITES_KEY) ?? '[]')
    if (!Array.isArray(parsed)) return []
    return parsed.flatMap((entry): RouteFavorite[] => {
      if (!entry || typeof entry !== 'object') return []
      const value = entry as Record<string, unknown>
      const point = readStoredMapPoint(value.point)
      return point && typeof value.id === 'string'
        ? [{ id: value.id, point, savedAt: typeof value.savedAt === 'number' ? value.savedAt : 0 }]
        : []
    }).slice(0, 8)
  } catch { return [] }
}

function routePointIdentity(point: MapPoint): string {
  if (point.stopId) return `stop:${point.stopId}`
  if (point.landmarkId) return `landmark:${point.landmarkId}`
  return `coords:${point.lat.toFixed(5)}:${point.lng.toFixed(5)}`
}

function routeHistoryIdentity(item: Pick<RouteHistoryItem, 'origin' | 'destination'>): string {
  return `${routePointIdentity(item.origin)}>${routePointIdentity(item.destination)}`
}

function readRouteHistory(): RouteHistoryItem[] {
  try {
    const parsed: unknown = JSON.parse(safeLocalStorage()?.getItem(ROUTE_HISTORY_KEY) ?? '[]')
    if (!Array.isArray(parsed)) return []
    return parsed.flatMap((entry): RouteHistoryItem[] => {
      if (!entry || typeof entry !== 'object') return []
      const value = entry as Record<string, unknown>
      const origin = readStoredMapPoint(value.origin)
      const destination = readStoredMapPoint(value.destination)
      return origin && destination && typeof value.id === 'string'
        ? [{ id: value.id, origin, destination, searchedAt: typeof value.searchedAt === 'number' ? value.searchedAt : 0 }]
        : []
    }).slice(0, 8)
  } catch { return [] }
}

function readSavedDestinations(): Partial<Record<DestinationShortcutId, MapPoint>> {
  try {
    const stored = window.localStorage.getItem(SAVED_DESTINATIONS_KEY)
    if (!stored) return {}
    const parsed: unknown = JSON.parse(stored)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {}

    const destinations: Partial<Record<DestinationShortcutId, MapPoint>> = {}
    for (const shortcut of DESTINATION_SHORTCUTS) {
      const value = (parsed as Record<string, unknown>)[shortcut.id]
      if (!value || typeof value !== 'object') continue
      const point = value as Record<string, unknown>
      // Une coordonnée stockée hors du globe est ignorée, jamais affichée.
      if (!isValidLatLng(point.lat, point.lng)) continue
      destinations[shortcut.id] = { lat: point.lat as number, lng: point.lng as number, label: shortcut.label, kind: 'map' }
    }
    return destinations
  } catch {
    return {}
  }
}

/** Rayon strict demandé pour « autour de vous » : 1 km. Les arrêts publiés
 *  au-delà sont exclus, même si l’API renvoie un rayon plus large. */
const NEARBY_RADIUS_M = 1000
const NEARBY_LIMIT = 50
/** Walking radius asked from the routing API: declared links only, never a shortcut. */
const ROUTE_MAX_WALK_M = 900

type ApiResult = { ok: true; payload: unknown } | { ok: false; status: number; code: string | null }

/** The browser only ever calls relative URLs; Vite relays /api to the local API.
 *  A request that never answers within the delay is reported as an absent server. */
async function fetchApi(path: string): Promise<ApiResult> {
  try {
    return await timedRequest(path, {}, async (response): Promise<ApiResult> => {
      if (!response.ok) {
        let code: string | null = null
        const body = await readJsonBody(response)
        if (body && typeof body === 'object' && 'error' in body) {
          const candidate = (body as { error: unknown }).error
          if (typeof candidate === 'string') code = candidate
        }
        return { ok: false, status: response.status, code }
      }
      return { ok: true, payload: await response.json() }
    })
  } catch {
    return { ok: false, status: 0, code: null }
  }
}

/** Identifiants de requête : seule la dernière réponse d’une famille est affichée. */
type RequestKey = 'published' | 'lines' | 'nearby' | 'stopSearch' | 'openStop' | 'journey' | 'governance'

/** Liste publiée vide, constante : évite de re-rendre la carte à chaque tic. */
const NO_PUBLISHED_STOPS: readonly PublishedStop[] = []

/**
 * Hauteur de la coquille en pixels, posée en `--app-height`.
 * Tant que la première mesure n'est pas faite, aucune variable n'est écrite :
 * le repli CSS (`100svh`) s'applique.
 */
function shellHeightStyle(height: number | null): CSSProperties | undefined {
  if (height === null || height <= 0) return undefined
  return { '--app-height': `${Math.round(height)}px` } as CSSProperties
}

/** Pont stable : la fonction reçue reste la même pour la carte mémorisée, tout en
 *  appelant toujours la version la plus récente (état à jour). */
function useStableCallback<A extends unknown[], R>(callback: (...args: A) => R): (...args: A) => R {
  const ref = useRef(callback)
  useLayoutEffect(() => {
    ref.current = callback
  })
  return useCallback((...args: A) => ref.current(...args), [])
}

/** Honest wording for every refusal the routing API can return. */
function journeyErrorMessage(code: string | null): string {
  switch (code) {
    case 'NOT_PUBLISHED':
      return 'Aucun jeu de transport publié : aucun itinéraire ne peut être calculé.'
    case 'GRAPH_UNAVAILABLE':
      return 'Le graphe d’itinéraires n’est pas construit pour le snapshot publié. Reconstruisez-le avec « npm run graph:build » : aucun trajet n’est deviné en attendant.'
    case 'PLACE_NOT_FOUND':
      return 'Aucun arrêt publié ne correspond à ce point. Choisissez un arrêt publié ou un point sur la carte : aucun lieu n’est deviné.'
    case 'PLACE_UNUSABLE':
      return 'Ce lieu publié n’a pas de coordonnées déclarées : il ne peut pas servir de point de départ ou d’arrivée.'
    case 'INVALID_QUERY':
      return 'Demande incomplète : choisissez un départ et une destination, puis relancez la recherche.'
    default:
      return 'Le calcul d’itinéraire n’a pas répondu. Réessayez : aucune course n’est affichée sans réponse du serveur.'
  }
}

function snapshotUnavailable(result: ApiResult): boolean {
  if (result.ok) return false
  return result.status === 0 || (result.status === 404 && result.code === null) || result.code === 'NOT_PUBLISHED'
}

function explicitJourneyNetwork(journey: Journey): 'brt' | 'ter' | null {
  const label = `${journey.routeShortName ?? ''} ${journey.routeLongName ?? ''}`
  const isBrt = /(?:^|[^a-z0-9])(?:brt|b1)(?=$|[^a-z0-9])/i.test(label)
  const isTer = /(?:^|[^a-z0-9])ter(?=$|[^a-z0-9])/i.test(label)
  if (isBrt === isTer) return null
  return isBrt ? 'brt' : 'ter'
}

function assistantScheduleFromJourney(search: JourneySearch | null, now: number): AssistantContext['nextDepartureAt'] {
  if (!search) return null
  for (const journey of search.results) {
    if (journey.departureStatus !== 'SCHEDULED' || !journey.nextDepartureAt) continue
    if (getRemainingMinutes(journey.nextDepartureAt, now) === null) continue
    const network = explicitJourneyNetwork(journey)
    if (!network) continue
    const departureStop = journey.departure.stopName ?? journey.departure.stopId
    const arrivalStop = journey.arrival.stopName ?? journey.arrival.stopId
    return {
      network,
      status: 'SCHEDULED',
      nextDepartureAt: journey.nextDepartureAt,
      routeDescription: `${journeyRouteLabel(journey)} · ${departureStop} → ${arrivalStop}`,
    }
  }
  return null
}

/** La barre de navigation répartit l’application en 4 piliers exclusifs :
 *  Explorer (carte + GPS + guide de destination), Trajet (préparation d’itinéraire),
 *  Alertes (information voyageur), Paramètres (aide, données, CGU, historique
 *  et console technique locale). */
const NAV_ITEMS: { id: TabId; label: string; icon: typeof Compass }[] = [
  { id: 'explore', label: 'Explorer', icon: Compass },
  { id: 'route', label: 'Trajet', icon: RouteIcon },
  { id: 'alerts', label: 'Alertes', icon: Bell },
  { id: 'settings', label: 'Paramètres', icon: Settings },
]

/** Mobilités résumées dans Explorer, dans l’ordre d’affichage. */
const COMPACT_NETWORK_IDS: readonly NetworkId[] = ['ter', 'brt', 'ddd', 'aftu_tata']

/** Fenêtre générale du réseau : distincte des premiers départs par segment/gare. */
function mobilityServiceWindow(id: MobilityId, now: number) {
  const network = NETWORK_REFERENCE_DATA[id]
  if (id === 'ter') {
    const sundayOrHoliday = new Date(now).getUTCDay() === 0 || isSenegalPublicHoliday(now)
    return { start: sundayOrHoliday ? '06:30' : '05:30', end: network.serviceEnd }
  }
  return serviceWindowForDay(now, network.officialFrequencies, {
    start: network.serviceStart,
    end: network.displayServiceEnd ?? network.serviceEnd,
  })
}

const NETWORK_ICONS: Record<NetworkId, typeof TrainFront> = {
  ter: TrainFront,
  brt: BusFront,
  ddd: BusFront,
  aftu_tata: BusFront,
  other: BusFront,
}

/** Display only. A published stop can share both a name and an ID with a local
 * reference; never infer a network for a snapshot or a free map selection. */
function pickedPointDetail(point: MapPoint): string {
  const coords = `${point.lat.toFixed(4)}, ${point.lng.toFixed(4)}`
  if (point.kind === 'stop') return `${coords} · arrêt publié`
  if (point.landmarkId) return `${coords} · repère géographique`
  const stop = !point.kind && !point.snapshotId && point.stopId ? getCorridorStop(point.stopId) : null
  return stop && stop.lat === point.lat && stop.lon === point.lng
    ? `${stop.id.split('-')[0].toUpperCase()} · référence · ${coords}` : coords
}

function NetworkIcon({ id, size = 18 }: { id: NetworkId; size?: number }) {
  const Icon = NETWORK_ICONS[id]
  return <Icon size={size} strokeWidth={1.8} aria-hidden="true" />
}

function ReferenceStopMark({ stopId, size = 15 }: { stopId: string; size?: number }) {
  const id = mobilityFromStopId(stopId) ?? 'brt'
  const Icon = id === 'ter' ? TrainFront : BusFront
  return <span className={`stop-row-icon reference-icon-${id} mobility-tile mobility-${id}`}><Icon size={size} /></span>
}

function App() {
  /** Hauteur verrouillée de la coquille : elle ne varie pas quand le clavier
   *  mobile s'ouvre, la mise en page ne se décale plus sous le doigt. */
  const viewportLock = useViewportLock()
  /** Réglages de l'appareil : ils pilotent le calcul, les unités et l'affichage. */
  const preferences = usePreferences()
  const [activeTab, setActiveTab] = useState<TabId>('explore')
  const [search, setSearch] = useState('')
  const [networkLayers, setNetworkLayers] = useState<Record<NetworkId, boolean>>({
    ter: true,
    brt: true,
    ddd: true,
    aftu_tata: true,
    other: true,
  })
  const [layersOpen, setLayersOpen] = useState(false)
  const [location, setLocation] = useState<UserLocation | null>(null)
  const [locationObservedAt, setLocationObservedAt] = useState<number | null>(null)
  const [gpsState, setGpsState] = useState<GpsState>('idle')
  const [recenterTo, setRecenterTo] = useState<Coordinates | null>(null)
  const [zoomAction, setZoomAction] = useState<{ delta: number; nonce: number } | null>(null)
  const [nextZoomNonce, setNextZoomNonce] = useState(0)
  const [routePoints, storeRoutePoints] = useState<Partial<Record<RoutePointKey, MapPoint>>>({})
  const [documentaryEndpoints, setDocumentaryEndpoints] = useState<Partial<Record<RoutePointKey, { kind: 'documentary'; stopId: string; label: string; detail: string }>>>({})
  const [documentaryStopOptions, setDocumentaryStopOptions] = useState<StopOption[]>([])
  const [documentaryGraphStatus, setDocumentaryGraphStatus] = useState<'idle' | 'loading' | 'ready' | 'partial' | 'unavailable'>('idle')
  const [documentaryUnavailableNetworks, setDocumentaryUnavailableNetworks] = useState<string[]>([])
  const [roadResult, setSearchRoute] = useState<{ origin: MapPoint; destination: MapPoint; geometry: Coordinates[] } | null>(null)
  const searchRoute = roadResult && roadResult.origin === routePoints.origin && roadResult.destination === routePoints.destination ? roadResult.geometry : null
  const [departureInput, setDepartureInput] = useState(() => new Date().toISOString().slice(0, 16))
  const departAt = Date.parse(`${departureInput}Z`) / 1000 // field is explicitly Dakar time, never browser local
  const [portionChoice, setPortionChoice] = useState<{ result: DakarOutcome; id: string }>()
  const [selectedTripId, setSelectedTripId] = useState<string>()
  const [stepFreeOnly, setStepFreeOnly] = useState(false)
  const [maxChanges, setMaxChanges] = useState(3)
  const [hoursOnly, setHoursOnly] = useState(false)
  const [routeSearchOpen, setRouteSearchOpen] = useState(true)
  const roadRouteRequestId = useRef(0)
  /** Comparaison calculée pour l'écran Trajet, conservée entre les onglets. */
  const [pickingPoint, setPickingPoint] = useState<RoutePointKey | null>(null)
  const [savedDestinations, setSavedDestinations] = useState(() => readSavedDestinations())
  const [routeFavorites, setRouteFavorites] = useState<RouteFavorite[]>(() => readRouteFavorites())
  const [routeHistory, setRouteHistory] = useState<RouteHistoryItem[]>(() => readRouteHistory())
  const [pendingShortcut, setPendingShortcut] = useState<DestinationShortcutId | null>(null)
  /** Onglet vers lequel revenir après un choix de point sur la carte. */
  const [pickReturnTab, setPickReturnTab] = useState<TabId | null>(null)
  const [routeAttempted, setRouteAttempted] = useState(false)
  const [journey, setJourney] = useState<JourneyState>(IDLE_JOURNEY)
  const [candidateBusPlanState, setCandidateBusPlanState] = useState<{ requestKey: string; plan: CandidateBusPlan | null } | null>(null)
  const reportCandidateBusPlan = useCallback((plan: CandidateBusPlan | null, requestKey: string) => setCandidateBusPlanState({ requestKey, plan }), [])
  const [countdownNow, setCountdownNow] = useState(() => Date.now())
  /** Vue de l’onglet Alertes : informations officielles, ou « Direct rue ». */
  const [alertsView, setAlertsView] = useState<'official' | 'street'>('official')
  /** Signalements d’usagers : locaux à l’appareil, jamais transmis. */
  const [streetReports, setStreetReports] = useState<StreetReport[]>(() => readStreetReports(safeLocalStorage()))
  const withdrawnPendingReports = useRef(new Set<string>())
  const pendingSharedReports = useRef(new Set<string>())
  const appMounted = useRef(true)
  const initialLocationRequested = useRef(false)
  const locationAgeMs = locationObservedAt === null ? Infinity : Date.now() - locationObservedAt
  const trafficLocation = gpsState === 'ready' && locationAgeMs >= 0 && locationAgeMs < TRAFFIC_ALERT_TTL_MS ? location : null
  const traffic = useTrafficAlerts(trafficLocation, refreshTrafficGps)

  // Au premier affichage, demander la position pour ouvrir directement les mobilités à 1 km.
  // Le réglage de confidentialité de l’usager reste prioritaire.
  useEffect(() => {
    if (preferences.privacy.gps === 'never' || initialLocationRequested.current) return
    initialLocationRequested.current = true
    requestLocation('center')
  }, [preferences.privacy.gps])
  const community = useCommunityReports()
  const [toast, setToast] = useState<string | null>(null)
  const [gpsMessage, setGpsMessage] = useState<string | null>(null)
  const [exploreFilter, setExploreFilter] = useState<NetworkId | 'all'>('all')
  const [selectedExploreNetwork, setSelectedExploreNetwork] = useState<NetworkId | null>(null)
  const [theme, setTheme] = useState<ThemeMode>(() => readInitialTheme())
  /** Section technique de l’onglet Paramètres : console d’administration locale. */
  const [consoleOpen, setConsoleOpen] = useState(false)
  /** Réponse de l’assistant à la dernière recherche universelle. */
  const [assistantAnswer, setAssistantAnswer] = useState<{ question: string; answer: string; traffic?: boolean } | null>(null)
  const [governance, setGovernance] = useState<GovernanceState>({ status: 'idle', datasets: [], pipeline: null, error: null })
  const [published, setPublished] = useState<PublishedState>({ status: 'idle', network: null, error: null })
  const [nearby, setNearby] = useState<NearbyState>({ status: 'idle', stops: [], radius: NEARBY_RADIUS_M, error: null })
  const [lines, setLines] = useState<LinesState>({ status: 'idle', routes: [], error: null })
  const [stopSearch, setStopSearch] = useState<StopSearchState>({ status: 'idle', query: '', stops: [], error: null })
  const [selectedStop, setSelectedStop] = useState<PublishedStopDetail | null>(null)
  const [selectedStopError, setSelectedStopError] = useState<string | null>(null)
  const [showCoverage, setShowCoverage] = useState(true)
  const toastTimer = useRef<number | undefined>(undefined)
  const searchInputRef = useRef<HTMLInputElement | null>(null)
  /** Numéro de la dernière requête lancée par famille : une réponse plus ancienne
   *  que la dernière demande est ignorée, elle ne remplace jamais un résultat récent. */
  const requestIds = useRef<Record<RequestKey, number>>({
    published: 0,
    lines: 0,
    nearby: 0,
    stopSearch: 0,
    openStop: 0,
    journey: 0,
    governance: 0,
  })
  // Any new selection supersedes in-flight driving and snapshot requests,
  // including a change made from the chat while a request is pending.
  const setRoutePoints = useCallback((next: Parameters<typeof storeRoutePoints>[0]) => {
    roadRouteRequestId.current += 1
    requestIds.current.journey += 1
    setSelectedTripId(undefined)
    setHoursOnly(false) // an explicit map/stop choice returns to geographic routing
    storeRoutePoints(next)
  }, [])
  /** Dernière valeur des points de trajet, lue par les rappels asynchrones (GPS). */
  const routePointsRef = useRef(routePoints)
  const network = published.network
  const dataAvailable = network !== null && isCurrentSnapshot(network)
  const snapshotId = dataAvailable ? network.snapshot?.snapshotId : undefined
  const mappablePublishedStops = dataAvailable ? nearby.stops : NO_PUBLISHED_STOPS

  // Réseau de référence : TER/BRT en tracés structurants complets (continu),
  // DDD (jaune #F59E0B) et AFTU/TATA (orange #D97706) en pointillés légers + pastilles.
  // Piloté par les interrupteurs de couche existants. Mémorisé pour éviter recalcul à chaque tic.
  const visibleCorridorLines = useMemo(
    () => CORRIDOR_LINES.filter((line) => networkLayers[line.network]),
    [networkLayers],
  )
  const visibleCorridorStops = useMemo<CorridorStop[]>(
    () => [
      ...(networkLayers.ter ? TER_STOPS : []),
      ...(networkLayers.brt ? BRT_STOPS : []),
      ...(networkLayers.ddd ? DDD_STOPS : []),
      ...(networkLayers.aftu_tata ? AFTU_STOPS : []),
      ...(networkLayers.aftu_tata ? TATA_STOPS : []),
    ],
    [networkLayers.ter, networkLayers.brt, networkLayers.ddd, networkLayers.aftu_tata],
  )

  useEffect(() => {
    routePointsRef.current = routePoints
  }, [routePoints])

  /** Ouvre une nouvelle requête de la famille et renvoie son numéro. */
  const beginRequest = useCallback((key: RequestKey): number => {
    requestIds.current[key] += 1
    return requestIds.current[key]
  }, [])
  const isLatestRequest = useCallback((key: RequestKey, id: number): boolean => requestIds.current[key] === id, [])

  function handleSelectCorridorStop(stop: CorridorStop) {
    triggerHaptic(8)
    setRecenterTo({ lat: stop.lat, lng: stop.lon })
    const lines = linesServingStop(stop.id).filter(line => !(stop.id.startsWith('tata-') && line.shortName === 'AFTU'))
    announce(
      `${stop.name} — ${stop.id.startsWith('tata-') ? 'TATA' : networkLabelOf(stop.id)} (réseau de référence)` +
        (lines.length > 0 ? ` · ligne${lines.length > 1 ? 's' : ''} ${lines.map((line) => line.shortName).join(', ')}` : ''),
    )
  }

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (event: MediaQueryListEvent) => {
      const stored = safeLocalStorage()?.getItem(THEME_STORAGE_KEY)
      if (stored !== 'dark' && stored !== 'light') {
        setTheme(event.matches ? 'dark' : 'light')
      }
    }
    media.addEventListener?.('change', onChange)
    return () => media.removeEventListener?.('change', onChange)
  }, [])

  function toggleTheme() {
    triggerHaptic(10)
    const next: ThemeMode = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    try {
      safeLocalStorage()?.setItem(THEME_STORAGE_KEY, next)
    } catch {
      // Stockage indisponible : le thème reste actif en mémoire.
    }
  }

  function handleSelectExploreNetwork(id: NetworkId) {
    triggerHaptic(12)
    const next = selectedExploreNetwork === id ? null : id
    setSelectedExploreNetwork(next)
    // Ouvrir ou fermer le volet des horaires n'affiche que la couche du réseau :
    // la carte ne bouge pas (pas de zoom ni de recentrage). Elle ne se recentre
    // que si l'usager touche explicitement une gare.
    if (next) {
      setNetworkLayers((layers) => (layers[next] ? layers : { ...layers, [next]: true }))
    }
  }

  useEffect(() => {
    appMounted.current = true
    return () => { appMounted.current = false; window.clearTimeout(toastTimer.current) }
  }, [])

  /**
   * Décomptes de référence : pour chaque mobilité qui publie une fréquence
   * officielle, le prochain créneau de la grille déclarée est calculé à partir
   * de l’horloge courante. Le décompte n’est donc jamais figé : il descend
   * jusqu’au créneau, puis passe au suivant. Ce n’est pas du temps réel.
   */
  const referencePassages = useMemo(
    () =>
      COMPACT_NETWORK_IDS.map((id) => {
        const network = NETWORK_SOURCES.find((candidate) => candidate.id === id)
        const passage = nextReferencePassage(network?.referenceData?.officialFrequencies ?? [], countdownNow)
        return { id, network, passage }
      }).filter((entry): entry is { id: NetworkId; network: NetworkSource; passage: NextPassage | null } =>
        Boolean(entry.network),
      ),
    [countdownNow],
  )

  // Une seule temporisation est armée : elle vise l’instant précis où l’une des
  // valeurs affichées doit diminuer (départ GTFS programmé ou créneau de
  // référence). Elle est nettoyée au démontage et à chaque réveil.
  const countdownDeadlines = useMemo(() => {
    const deadlines: string[] = []
    for (const item of journey.search?.results ?? []) {
      if (item.departureStatus === 'SCHEDULED' && item.nextDepartureAt) deadlines.push(item.nextDepartureAt)
    }
    for (const entry of referencePassages) {
      if (entry.passage) deadlines.push(entry.passage.nextDepartureAt)
    }
    return deadlines
  }, [journey.search, referencePassages])

  useEffect(() => {
    const delay = nextCountdownTickDelay(countdownDeadlines, countdownNow)
    if (delay === null) return
    const timer = window.setTimeout(() => setCountdownNow(Date.now()), delay)
    return () => window.clearTimeout(timer)
  }, [countdownDeadlines, countdownNow])

  // Les raccourcis clavier passent par une référence : le gestionnaire voit
  // toujours l’état courant (onglet de retour, point en cours de choix…).
  const shortcutRef = useRef<(event: KeyboardEvent) => void>(() => {})

  shortcutRef.current = function handleKeyboardShortcut(event: KeyboardEvent) {
    if (activeTab === 'explore' && (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault()
      // preventScroll : le focus programmé ne décale pas la mise en page.
      searchInputRef.current?.focus({ preventScroll: true })
    }
    if (event.key === 'Escape') {
      setLayersOpen(false)
      if (pickingPoint) cancelPointSelection()
      else setPickingPoint(null)
    }
  }

  useEffect(() => {
    const listener = (event: KeyboardEvent) => shortcutRef.current(event)
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [])

  function announce(message: string) {
    if (!appMounted.current) return
    setToast(message)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 3600)
  }

  const loadGovernance = useCallback(async () => {
    const id = beginRequest('governance')
    setGovernance((current) => ({ ...current, status: 'loading', error: null }))
    const fetchJson = (path: string) =>
      timedRequest(path, {}, async (response) => ({
        status: response.status,
        ok: response.ok,
        body: response.ok ? await response.json() : undefined,
      }))
    const offline = (error: string) => ({ status: 'offline' as const, datasets: [], pipeline: null, error })
    try {
      const [catalogResponse, pipelineResponse] = await Promise.all([fetchJson('/api/catalog'), fetchJson('/api/pipeline')])
      if (!isLatestRequest('governance', id)) return
      if (!catalogResponse.ok || !pipelineResponse.ok) {
        setGovernance(offline(`L’API d’administration a répondu ${catalogResponse.status} / ${pipelineResponse.status}.`))
        return
      }
      const catalog = parseCatalogPayload(catalogResponse.body)
      const pipeline = parsePipelinePayload(pipelineResponse.body)
      if (!catalog.ok) {
        setGovernance(offline(catalog.reason))
        return
      }
      if (!pipeline.ok) {
        setGovernance(offline(pipeline.reason))
        return
      }
      setGovernance({ status: 'ready', datasets: catalog.value, pipeline: pipeline.value, error: null })
    } catch {
      if (!isLatestRequest('governance', id)) return
      setGovernance(offline('L’API d’administration locale ne répond pas sur /api.'))
    }
  }, [beginRequest, isLatestRequest])

  // Le catalogue local (staging, revue, publications) n’est interrogé que
  // lorsque la section technique de Paramètres est ouverte.
  useEffect(() => {
    if (activeTab !== 'settings' || !consoleOpen) return
    if (governance.status === 'idle') void loadGovernance()
  }, [activeTab, consoleOpen, governance.status, loadGovernance])

  const loadPublishedNetwork = useCallback(async () => {
    const id = beginRequest('published')
    setPublished((current) => ({ ...current, status: 'loading', error: null }))
    const result = await fetchApi('/api/network')
    if (!isLatestRequest('published', id)) return
    if (!result.ok) {
      setPublished({
        status: 'error',
        network: null,
        error: result.status === 0 ? 'L’API de lecture locale ne répond pas sur /api.' : `L’API de lecture a répondu ${result.status}${result.code ? ` (${result.code})` : ''}.`,
      })
      return
    }
    const parsed = parseNetworkPayload(result.payload)
    if (!parsed.ok) {
      setPublished({ status: 'error', network: null, error: parsed.reason })
      return
    }
    setPublished({ status: 'ready', network: parsed.value, error: null })
  }, [])

  useEffect(() => {
    void loadPublishedNetwork()
  }, [loadPublishedNetwork])

  const reviewedSnapshot = network?.passengerReview && Date.parse(network.snapshot?.validUntil ?? '') > Date.now() ? snapshotId : undefined
  const edition = usePassengerNetwork(reviewedSnapshot, departureInput.slice(0, 10), loadPublishedNetwork)
  // Discover a newly available review on a live API too. Static hosting has no
  // network payload: it must not start a recurring 404 poll.
  const discover = network !== null && !reviewedSnapshot
  useEffect(() => {
    if (!discover) return
    const refresh = () => { if (!document.hidden) void loadPublishedNetwork() }
    document.addEventListener('visibilitychange', refresh)
    const timer = setInterval(refresh, 60_000)
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', refresh) }
  }, [discover, loadPublishedNetwork])
  const previousSnapshot = useRef(snapshotId)
  useEffect(() => {
    const previous = previousSnapshot.current
    previousSnapshot.current = snapshotId
    // First discovery can legitimately finish just after a coordinate-based
    // search. Keep it if it refers to the same snapshot, never on rotation.
    if ((previous && previous !== snapshotId) || (snapshotId && journey.search && journey.search.snapshotId !== snapshotId)) {
      beginRequest('journey'); setJourney(IDLE_JOURNEY); setRouteAttempted(false)
    }
  }, [snapshotId, journey.search, beginRequest])

  const loadPublishedLines = useCallback(async () => {
    const id = beginRequest('lines')
    setLines({ status: 'loading', routes: [], error: null })
    const result = await fetchApi('/api/routes?limit=100')
    if (!isLatestRequest('lines', id)) return
    if (!result.ok) {
      setLines({ status: 'error', routes: [], error: result.code === 'NOT_PUBLISHED' ? 'Aucune ligne publiée pour le moment.' : 'Les lignes publiées n’ont pas pu être lues.' })
      return
    }
    const parsed = parseRoutesPayload(result.payload)
    if (!parsed.ok) {
      setLines({ status: 'error', routes: [], error: parsed.reason })
      return
    }
    setLines({ status: 'ready', routes: parsed.value, error: null })
  }, [])

  useEffect(() => {
    if (!dataAvailable || lines.status !== 'idle') return
    void loadPublishedLines()
  }, [dataAvailable, lines.status, loadPublishedLines])

  useEffect(() => {
    if (dataAvailable) return
    // Nothing is served any more: the app drops the published view instead of
    // keeping a snapshot on screen that is no longer the published one.
    setSelectedStop(null)
    setSelectedStopError(null)
    setNearby({ status: 'idle', stops: [], radius: NEARBY_RADIUS_M, error: null })
  }, [dataAvailable])

  const loadNearbyStops = useCallback(async (origin: Coordinates) => {
    const id = beginRequest('nearby')
    setNearby({ status: 'loading', stops: [], radius: NEARBY_RADIUS_M, error: null })
    const result = await fetchApi(
      `/api/stops/near?lat=${encodeURIComponent(origin.lat)}&lon=${encodeURIComponent(origin.lng)}&radius=${NEARBY_RADIUS_M}&limit=${NEARBY_LIMIT}`,
    )
    if (!isLatestRequest('nearby', id)) return
    if (!result.ok) {
      setNearby({
        status: 'error',
        stops: [],
        radius: NEARBY_RADIUS_M,
        error: result.code === 'NOT_PUBLISHED' ? 'Aucun jeu publié : rien à afficher autour de vous.' : 'Les arrêts publiés à proximité n’ont pas pu être lus.',
      })
      return
    }
    const parsed = parseStopsPayload(result.payload)
    if (!parsed.ok) {
      setNearby({ status: 'error', stops: [], radius: NEARBY_RADIUS_M, error: parsed.reason })
      return
    }
    setNearby({ status: 'ready', stops: parsed.value, radius: NEARBY_RADIUS_M, error: null })
  }, [])

  const lastNearbySample = useRef<{ lat: number; lng: number; at: number } | null>(null)
  const proximityWatchId = useRef<number | null>(null)
  const nearbyLoaderRef = useRef(loadNearbyStops)
  const dataAvailableRef = useRef(dataAvailable)
  useEffect(() => { nearbyLoaderRef.current = loadNearbyStops }, [loadNearbyStops])
  useEffect(() => { dataAvailableRef.current = dataAvailable }, [dataAvailable])

  useEffect(() => {
    if (!dataAvailable || !location || nearby.status !== 'idle') return
    lastNearbySample.current = { lat: location.lat, lng: location.lng, at: Date.now() }
    void loadNearbyStops(location)
  }, [dataAvailable, location, nearby.status, loadNearbyStops])

  /** Suivi GPS : la liste « Mobilités à proximité » se met à jour avec la
   *  position, sans recentrer la carte à chaque pas. */
  const ensureProximityWatch = useCallback(() => {
    const geo = navigator.geolocation
    if (!geo || typeof geo.watchPosition !== 'function' || proximityWatchId.current !== null) return
    proximityWatchId.current = geo.watchPosition(
      (position) => {
        if (!isValidLatLng(position.coords.latitude, position.coords.longitude)) return
        const coords = { lat: position.coords.latitude, lng: position.coords.longitude }
        setLocation({ ...coords, accuracy: position.coords.accuracy })
        setLocationObservedAt(Date.now())
        setGpsState('ready')
        setGpsMessage(position.coords.accuracy > 100 ? 'Position approximative' : 'Position localisée')
        if (!dataAvailableRef.current) return
        const last = lastNearbySample.current
        const moved = !last || haversineMeters(
          { lat: last.lat, lon: last.lng },
          { lat: coords.lat, lon: coords.lng },
        ) >= 80
        const stale = !last || Date.now() - last.at >= 20_000
        if (!moved && !stale) return
        lastNearbySample.current = { ...coords, at: Date.now() }
        void nearbyLoaderRef.current(coords)
      },
      () => {
        // Un échec de suivi ne retire pas une position déjà affichée.
      },
      { enableHighAccuracy: true, maximumAge: 5_000, timeout: 15_000 },
    )
  }, [])

  useEffect(() => {
    if (gpsState !== 'ready') return
    ensureProximityWatch()
  }, [gpsState, ensureProximityWatch])

  useEffect(() => () => {
    const id = proximityWatchId.current
    if (id === null) return
    proximityWatchId.current = null
    try { navigator.geolocation?.clearWatch(id) } catch { /* déjà arrêté */ }
  }, [])

  async function openStop(stop: PublishedStop) {
    const id = beginRequest('openStop')
    setSelectedStopError(null)
    const result = await fetchApi(`/api/stops/${encodeURIComponent(stop.stopId)}`)
    if (!isLatestRequest('openStop', id)) return
    if (!result.ok) {
      setSelectedStop(null)
      setSelectedStopError(result.code === 'NOT_PUBLISHED' ? 'Cet arrêt n’est plus servi : la publication a été annulée.' : 'La fiche de cet arrêt n’a pas pu être lue.')
      announce('Fiche d’arrêt indisponible.')
      return
    }
    const parsed = parseStopDetailPayload(result.payload)
    if (!parsed.ok) {
      setSelectedStop(null)
      setSelectedStopError(parsed.reason)
      return
    }
    setSelectedStop(parsed.value)
    if (parsed.value.lat !== null && parsed.value.lon !== null) {
      setRecenterTo({ lat: parsed.value.lat, lng: parsed.value.lon })
    }
    announce(`Arrêt ${parsed.value.stopName} · ${parsed.value.routes.length} ligne${parsed.value.routes.length > 1 ? 's' : ''} déclarée${parsed.value.routes.length > 1 ? 's' : ''}.`)
  }

  /** Injecte uniquement les lieux reconnus et explicitement nommés dans Trajet. */
  function openAssistantJourney(origin: PlannerEndpoint, destination: PlannerEndpoint, tripId?: string) {
    setRouteSearchOpen(true)
    setDocumentaryEndpoints({})
    setRoutePoints({
      origin: { label: origin.label, lat: origin.lat, lng: origin.lon, stopId: origin.stopId, landmarkId: origin.landmarkId },
      destination: { label: destination.label, lat: destination.lat, lng: destination.lon, stopId: destination.stopId, landmarkId: destination.landmarkId },
    })
    setSelectedTripId(tripId)
    setJourney(IDLE_JOURNEY)
    setRouteAttempted(false)
    setPickingPoint(null)
    setActiveTab('route')
  }

  /** Recherche universelle (en-tête) : elle couvre l’index complet des arrêts
   *  et lignes — snapshot publié + réseau de référence TER/BRT — et interroge
   *  l’assistant, qui répond à partir des mêmes références avec leur provenance. */
  function askUniversalSearch(query: string) {
    const question = query.trim()
    setRouteSearchOpen(true)
    setActiveTab('route')
    setPickingPoint(null)
    if (!question) {
      setStopSearch({ status: 'idle', query: '', stops: [], error: null })
      setAssistantAnswer(null)
      return
    }

    // The separate driving tool is opt-in; a failed public-transport request
    // must not silently become an OSRM car route or send the OD to a geocoder.
    const driving = /^(?:en voiture|voiture|itinéraire automobile|trajet routier)\s*:\s*(.+)$/iu.exec(question)
    const roadQuery = driving && parseRoadRouteQuery(driving[1])
    if (roadQuery) {
      const requestId = ++roadRouteRequestId.current
      setSearchRoute(null)
      setAssistantAnswer({ question, answer: `Calcul de l’itinéraire routier entre ${roadQuery.origin} et ${roadQuery.destination}…` })
      setStopSearch({ status: 'idle', query: '', stops: [], error: null })
      announce(`Recherche de l’itinéraire entre ${roadQuery.origin} et ${roadQuery.destination}…`)
      void calculateRoadRoute(roadQuery.origin, roadQuery.destination).then((result) => {
        if (requestId !== roadRouteRequestId.current) return
        const origin: MapPoint = { ...result.origin }
        const destination: MapPoint = { ...result.destination }
        setDocumentaryEndpoints({})
        setRoutePoints({ origin, destination })
        setSearchRoute({ origin, destination, geometry: result.coordinates.map(({ lat, lng }) => ({ lat, lng })) })
        setRouteAttempted(false)
        setJourney(IDLE_JOURNEY)
        setActiveTab('route')
        const distance = (result.distanceMeters / 1000).toFixed(1).replace('.', ',')
        const minutes = Math.max(1, Math.round(result.durationSeconds / 60))
        const message = `Itinéraire automobile distinct des transports publics : ${result.origin.label} → ${result.destination.label}, environ ${distance} km et ${minutes} min hors conditions de circulation en direct.`
        setAssistantAnswer({ question, answer: message })
        announce(message)
      }).catch((error: unknown) => {
        if (requestId !== roadRouteRequestId.current) return
        const message = error instanceof Error ? error.message : 'Le calcul de cet itinéraire a échoué. Réessayez.'
        setAssistantAnswer({ question, answer: message })
        announce(message)
      })
      return
    }

    // Une nouvelle recherche non routière invalide toute réponse routière plus ancienne.
    roadRouteRequestId.current += 1
    const context: AssistantContext = {
      passengerRoute: (origin, destination, question, lang) => {
        const result = lookup(origin, destination, question, lang)
        openAssistantJourney(origin, destination, result.memory?.tripId)
        return result
      },
      publishedAvailable: dataAvailable,
      adminOnline: governance.status === 'ready',
      userLocation: trafficLocation
        ? { lat: trafficLocation.lat, lon: trafficLocation.lng, accuracyM: trafficLocation.accuracy }
        : null,
      trafficSummaryFr: aiSummaryFr || null,
      trafficSummaryWo: aiSummaryWo || null,
      trafficSummaryValidUntil,
    }
    const answer = answerAssistant(question, context)
    setAssistantAnswer({ question, answer, traffic: Boolean(context.trafficSummaryFr && answer.includes(context.trafficSummaryFr)) })
    void runStopSearch(question)
  }

  function useStopAsRoutePoint(stop: PublishedStopDetail, key: RoutePointKey) {
    const { lat, lon } = stop
    if (lat === null || lon === null) {
      announce('Cet arrêt n’a pas de coordonnées déclarées : il ne peut pas servir de point.')
      return
    }
    const point: MapPoint = { lat, lng: lon, label: stop.stopName, kind: 'stop', stopId: stop.stopId, snapshotId: stop.snapshotId }
    const other = key === 'origin' ? routePoints.destination : routePoints.origin
    setDocumentaryEndpoints((current) => { const next = { ...current }; delete next[key]; return next })
    setRoutePoints((current) => ({ ...current, [key]: point }))
    setRouteAttempted(false)
    setJourney(IDLE_JOURNEY)
    setActiveTab('route')
    announce(key === 'origin' ? `${stop.stopName} défini comme départ.` : `${stop.stopName} défini comme destination.`)
    // Les deux points sont connus : le trajet part aussitôt.
    if (other) completeJourneyIfReady(key === 'origin' ? { origin: point, destination: other } : { origin: other, destination: point })
  }

  const runStopSearch = useCallback(async (query: string) => {
    const trimmed = query.trim()
    const id = beginRequest('stopSearch')
    if (!trimmed) {
      setStopSearch({ status: 'idle', query: '', stops: [], error: null })
      return
    }
    setStopSearch({ status: 'loading', query: trimmed, stops: [], error: null })
    const result = await fetchApi(`/api/stops/search?q=${encodeURIComponent(trimmed)}&limit=20`)
    if (!isLatestRequest('stopSearch', id)) return
    if (!result.ok) {
      setStopSearch({
        status: 'error',
        query: trimmed,
        stops: [],
        error: result.code === 'NOT_PUBLISHED' ? 'Aucune donnée publiée : la recherche ne peut rien renvoyer.' : 'La recherche n’a pas pu être effectuée.',
      })
      return
    }
    const parsed = parseStopsPayload(result.payload)
    if (!parsed.ok) {
      setStopSearch({ status: 'error', query: trimmed, stops: [], error: parsed.reason })
      return
    }
    setStopSearch({ status: 'ready', query: trimmed, stops: parsed.value, error: null })
  }, [beginRequest, isLatestRequest])

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    askUniversalSearch(search)
  }

  function clearSearch() {
    setSearch('')
    setStopSearch({ status: 'idle', query: '', stops: [], error: null })
    setAssistantAnswer(null)
  }

  /** Annule un choix de point en cours et ramène l’utilisateur d’où il vient. */
  function cancelPointSelection() {
    const target = pickReturnTab
    setPickingPoint(null)
    setPendingShortcut(null)
    setPickReturnTab(null)
    setLayersOpen(false)
    if (target && target !== 'explore') setActiveTab(target)
  }

  function openRouteSearch() {
    setRouteSearchOpen(true)
  }

  function pinRouteFavorite(key: RoutePointKey) {
    if (!preferences.privacy.keepPlaceHistory) {
      announce('Activez la conservation de l’historique des lieux pour enregistrer un favori.')
      return
    }
    const point = routePoints[key]
    if (!point) return
    const identity = routePointIdentity(point)
    setRouteFavorites((current) => {
      const withoutDuplicate = current.filter((item) => routePointIdentity(item.point) !== identity)
      return [{ id: 'route-favorite-' + Date.now(), point, savedAt: Date.now() }, ...withoutDuplicate].slice(0, 8)
    })
    announce(point.label + ' ajouté aux favoris.')
  }

  function chooseRouteFavorite(point: MapPoint, key: RoutePointKey) {
    setDocumentaryEndpoints((current) => { const next = { ...current }; delete next[key]; return next })
    setRoutePoints((current) => ({ ...current, [key]: point }))
    setRouteAttempted(false)
    setJourney(IDLE_JOURNEY)
  }

  function removeRouteFavorite(id: string) {
    setRouteFavorites((current) => current.filter((item) => item.id !== id))
  }

  function chooseRouteHistory(item: RouteHistoryItem) {
    setRouteSearchOpen(true)
    setDocumentaryEndpoints({})
    setRoutePoints({ origin: item.origin, destination: item.destination })
    setRouteAttempted(false)
    setJourney(IDLE_JOURNEY)
    void runJourneySearch(item.origin, item.destination)
  }


  function startPointSelection(key: RoutePointKey) {
    setRouteSearchOpen(true)
    // La carte est visible directement dans Trajet : le choix reste sur place.
    setPendingShortcut(null)
    setPickReturnTab('route')
    setPickingPoint(key)
    setRouteAttempted(false)
    setJourney(IDLE_JOURNEY)
    setLayersOpen(false)
    announce(key === 'origin' ? 'Touchez la carte pour choisir un point de départ.' : 'Touchez la carte pour choisir une destination.')
  }

  function chooseDestinationShortcut(id: DestinationShortcutId) {
    setRouteSearchOpen(true)
    triggerHaptic(10)
    const shortcut = DESTINATION_SHORTCUTS.find((candidate) => candidate.id === id)!
    const saved = savedDestinations[id]
    if (saved) {
      // Un raccourci enregistré déclenche le trajet jusqu’au bout : la position
      // courante sert de départ lorsqu’elle est connue, sinon le départ déjà
      // choisi dans l’onglet Trajet.
      const origin = location ? { lat: location.lat, lng: location.lng, label: 'Ma position' } : routePoints.origin
      setDocumentaryEndpoints((current) => { const next = { ...current }; delete next.destination; if (location) delete next.origin; return next })
      setRoutePoints((current) => ({ ...current, ...(origin ? { origin } : {}), destination: saved }))
      setRouteAttempted(false)
      setJourney(IDLE_JOURNEY)
      setActiveTab('route')
      announce(`Destination ${shortcut.label} choisie.`)
      if (origin) void runJourneySearch(origin, saved)
      return
    }

    setPendingShortcut(id)
    setPickReturnTab('route')
    setPickingPoint('destination')
    setRouteAttempted(false)
    setJourney(IDLE_JOURNEY)
    setLayersOpen(false)
    announce(`Touchez la carte pour définir ${shortcut.label}.`)
  }

  function handleMapPick(point: DakarEndpoint) {
    if (!pickingPoint) return
    const picked = pickingPoint
    const shortcut = pendingShortcut
      ? DESTINATION_SHORTCUTS.find((candidate) => candidate.id === pendingShortcut)
      : undefined
    const nextPoint: MapPoint = shortcut
      ? { kind: 'map', lat: point.lat, lng: point.lng, label: shortcut.label }
      : { ...point, label: point.label ?? 'Point choisi sur la carte' }
    setDocumentaryEndpoints((current) => { const next = { ...current }; delete next[picked]; return next })
    setRoutePoints((current) => ({ ...current, [picked]: nextPoint }))
    if (pendingShortcut) {
      const savedId = pendingShortcut
      setSavedDestinations((current) => ({ ...current, [savedId]: nextPoint }))
    }
    setRouteAttempted(false)
    setJourney(IDLE_JOURNEY)
    setPickingPoint(null)
    setPendingShortcut(null)
    const target = pickReturnTab
    setPickReturnTab(null)
    if (target && target !== 'explore') setActiveTab(target)
    announce(shortcut ? `${shortcut.label} enregistrée comme destination.` : picked === 'origin' ? 'Point de départ enregistré.' : 'Destination enregistrée.')
    // Les deux points sont réunis : le calcul se lance sans attendre un clic de plus.
    const other = picked === 'origin' ? routePoints.destination : routePoints.origin
    if (other) {
      completeJourneyIfReady(picked === 'origin' ? { origin: nextPoint, destination: other } : { origin: other, destination: nextPoint })
    }
  }

  function requestLocation(purpose: 'center' | 'origin' = 'center') {
    // « Jamais » dans Paramètres → Confidentialité est appliqué ici : aucune
    // demande de position n'est envoyée au navigateur, et la raison est dite.
    if (preferences.privacy.gps === 'never') {
      setGpsState('denied')
      setGpsMessage('La géolocalisation est désactivée. Autorisez-la dans Paramètres, section Confidentialité et position, puis dans les réglages de votre navigateur.')
      announce('Géolocalisation désactivée dans vos réglages.')
      return
    }
    if (!('geolocation' in navigator)) {
      setGpsState('error')
      setGpsMessage('La géolocalisation n’est pas disponible sur cet appareil.')
      announce('La géolocalisation n’est pas disponible sur cet appareil.')
      return
    }

    const requestedJourney = requestIds.current.journey
    setGpsState('loading')
    setGpsMessage(null)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = { lat: position.coords.latitude, lng: position.coords.longitude }
        const result: UserLocation = { ...coords, accuracy: position.coords.accuracy }
        if (!isValidLatLng(coords.lat, coords.lng)) {
          setGpsState('error')
          setLocationObservedAt(null)
          setGpsMessage('Position GPS invalide. Réessayez la localisation.')
          return
        }
        setLocation(result)
        setLocationObservedAt(Date.now())
        setRecenterTo(coords)
        setGpsState('ready')
        setGpsMessage(position.coords.accuracy > 100 ? 'Position approximative' : 'Position localisée')
        if (dataAvailable) void loadNearbyStops(coords)
        if (purpose === 'origin') {
          // The user may have selected another stop or switched to timetable sheets.
          if (!isLatestRequest('journey', requestedJourney)) return
          const origin: MapPoint = { ...coords, label: 'Ma position' }
          setDocumentaryEndpoints((current) => { const next = { ...current }; delete next.origin; return next })
          setRoutePoints((current) => ({ ...current, origin }))
          setActiveTab('route')
          setRouteAttempted(false)
          setJourney(IDLE_JOURNEY)
          announce('Votre position a été choisie comme point de départ.')
          // La localisation renseigne le départ ; le calcul reste explicite via le bouton de recherche.
        } else {
          announce(position.coords.accuracy > 100 ? 'Position approximative affichée sur la carte.' : 'Votre position est affichée sur la carte.')
        }
      },
      (error) => {
        const denied = error.code === error.PERMISSION_DENIED
        setGpsState(denied ? 'denied' : 'error')
        const message = denied
          ? 'Autorisez la localisation précise dans votre navigateur et sur votre appareil pour afficher les mobilités dans un rayon de 1 km.'
          : error.code === error.TIMEOUT
            ? 'La localisation a pris trop de temps. Réessayez lorsque le signal sera meilleur.'
            : 'Localisation indisponible. Vérifiez les réglages de votre appareil et réessayez.'
        setGpsMessage(message)
        announce(message)
      },
      { enableHighAccuracy: true, timeout: 12_000, maximumAge: 30_000 },
    )
  }

  /** Revalidation horaire / après veille, uniquement après autorisation GPS.
   *  Aucun recentrage ni toast : la structure et les interactions restent inchangées. */
  function refreshTrafficGps() {
    if (gpsState !== 'ready' || !navigator.geolocation) return
    if (preferences.privacy.gps === 'never') return
    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (!isValidLatLng(position.coords.latitude, position.coords.longitude)) return
        setLocation({ lat: position.coords.latitude, lng: position.coords.longitude, accuracy: position.coords.accuracy })
        setLocationObservedAt(Date.now())
      },
      (error) => {
        setLocationObservedAt(null)
        setGpsState(error.code === error.PERMISSION_DENIED ? 'denied' : 'error')
        setGpsMessage('Position GPS à actualiser. Réessayez la localisation.')
      },
      { enableHighAccuracy: true, timeout: 12_000, maximumAge: 0 },
    )
  }

  /** Bouton « Mobilités à proximité » : position immédiate, puis suivi en direct. */
  function requestProximity() {
    ensureProximityWatch()
    requestLocation('center')
  }

  /** Recentre la carte sur un arrêt détecté, sans ouvrir le volet des réseaux. */
  function focusNearbyStop(stop: CorridorStop) {
    triggerHaptic(8)
    setRecenterTo({ lat: stop.lat, lng: stop.lon })
    const networkId = mobilityFromStopId(stop.id)
    const label = networkId ? CORRIDOR_NETWORKS[networkId].label : 'réseau de référence'
    const lines = linesServingStop(stop.id)
    announce(
      `${stop.name} — ${label}` +
        (lines.length > 0 ? ` · ${lines.map((line) => line.shortName).join(', ')}` : '') +
        ' · réseau de référence',
    )
  }

  function zoomMap(delta: number) {
    const nonce = nextZoomNonce + 1
    setNextZoomNonce(nonce)
    setZoomAction({ delta, nonce })
  }

  function toggleNetwork(id: NetworkId) {
    setNetworkLayers((current) => ({ ...current, [id]: !current[id] }))
  }

  /** Le graphe documentaire est chargé à l'ouverture de Trajet, pas au démarrage de l'application. */
  useEffect(() => {
    if (activeTab !== 'route' || !routeSearchOpen) return
    let current = true
    setDocumentaryGraphStatus('loading')
    void (async () => {
      try {
        const { ensureMobilityGraphLoaded } = await import('./domain/lazyMobilityGraph')
        const loadStatus = await ensureMobilityGraphLoaded()
        const { getRemoteMobilityGraph } = await import('./domain/mobilityKnowledge')
        const graph = getRemoteMobilityGraph()
        if (!current) return
        if (!graph) {
          setDocumentaryStopOptions([])
          setDocumentaryUnavailableNetworks(loadStatus.unavailableNetworks)
          setDocumentaryGraphStatus('unavailable')
          return
        }
        setDocumentaryStopOptions(buildDocumentaryStopOptions(graph))
        setDocumentaryUnavailableNetworks(loadStatus.unavailableNetworks)
        setDocumentaryGraphStatus(loadStatus.complete ? 'ready' : 'partial')
      } catch {
        if (current) { setDocumentaryStopOptions([]); setDocumentaryGraphStatus('unavailable') }
      }
    })()
    return () => { current = false }
  }, [activeTab, routeSearchOpen])

  /** Base géographique + groupe documentaire séparé, sans conversion de coordonnées. */
  const routeStopOptions = useMemo<StopOption[]>(
    () => [
      ...buildStopIndex(dataAvailable ? [...nearby.stops, ...stopSearch.stops].filter(s => !s.snapshotId || s.snapshotId === snapshotId) : [], edition.network.places.values(), snapshotId),
      ...documentaryStopOptions,
    ],
    [dataAvailable, nearby.stops, stopSearch.stops, edition.network, snapshotId, documentaryStopOptions],
  )

  /** Pose un point choisi dans l’index, ou explique pourquoi il est inutilisable. */
  function selectRoutePoint(key: RoutePointKey, option: StopOption) {
    if (option.kind === 'documentary' && option.stopId) {
      roadRouteRequestId.current += 1
      requestIds.current.journey += 1
      setSelectedTripId(undefined)
      storeRoutePoints((current) => { const next = { ...current }; delete next[key]; return next })
      setDocumentaryEndpoints((current) => ({ ...current, [key]: { kind: 'documentary', stopId: option.stopId!, label: option.label, detail: option.hint } }))
      setHoursOnly(false)
      setRouteAttempted(false)
      setJourney(IDLE_JOURNEY)
      setSearchRoute(null)
      announce(key === 'origin' ? `${option.label} choisi comme départ documentaire. Position et quai à confirmer.` : `${option.label} choisi comme destination documentaire. Position et quai à confirmer.`)
      return
    }
    setDocumentaryEndpoints((current) => { const next = { ...current }; delete next[key]; return next })
    const resolution = resolveEndpointCandidates([option])
    if (resolution.status !== 'resolved') {
      announce(`${option.label} : ${option.hint}. Aucun arrêt n’est inventé : ce choix ne fournit pas un point de départ ou d’arrivée exploitable.`)
      return
    }
    // The same stable endpoint contract is used before a selection enters the
    // local router. A map landmark remains a landmark; a published stop keeps
    // its snapshot namespace. Coordinates alone never become a stop ID.
    const next: MapPoint = toDakarEndpoint(resolution.endpoint)
    setRoutePoints((current) => ({ ...current, [key]: next }))
    setRouteAttempted(false)
    setJourney(IDLE_JOURNEY)
    announce(key === 'origin' ? `${option.label} défini comme départ.` : `${option.label} défini comme destination.`)
  }

  function clearRoutePoint(key: RoutePointKey) {
    setDocumentaryEndpoints((current) => { const next = { ...current }; delete next[key]; return next })
    setRoutePoints((current) => {
      const next = { ...current }
      delete next[key]
      return next
    })
    setRouteAttempted(false)
    setJourney(IDLE_JOURNEY)
  }

  function swapRoutePoints() {
    const origin = routePoints.origin
    const destination = routePoints.destination
    const documentaryOrigin = documentaryEndpoints.origin
    const documentaryDestination = documentaryEndpoints.destination
    setRoutePoints({ origin: destination, destination: origin })
    setDocumentaryEndpoints({ origin: documentaryDestination, destination: documentaryOrigin })
    setRouteAttempted(false)
    setJourney(IDLE_JOURNEY)
    if (origin && destination && !documentaryOrigin && !documentaryDestination) void runJourneySearch(destination, origin)
    else if ((origin || documentaryOrigin) && (destination || documentaryDestination)) setRouteAttempted(true)
  }

  /** Lance le calcul pour deux points explicites. Partagé par le formulaire et
   *  par toutes les actions qui définissent un trajet d’un seul geste. */
  const runJourneySearch = useCallback(async (origin: MapPoint, destination: MapPoint, searchPreferences: Preferences = preferences) => {
    setRouteSearchOpen(true)
    const searchedAt = Date.now()
    const historyId = searchedAt + '-' + origin.lat.toFixed(4) + '-' + destination.lat.toFixed(4)
    if (preferences.privacy.keepPlaceHistory) {
      const identity = routeHistoryIdentity({ origin, destination })
      setRouteHistory((current) => [
        { id: historyId, origin, destination, searchedAt },
        ...current.filter((item) => routeHistoryIdentity(item) !== identity),
      ].slice(0, 8))
    }
    const id = beginRequest('journey')
    roadRouteRequestId.current += 1
    setSearchRoute(null)
    if (!Number.isFinite(departAt)) return
    setRouteAttempted(true)
    if (stepFreeOnly) { setJourney(IDLE_JOURNEY); return } // the direct read API does not verify accessibility
    setJourney({ status: 'loading', search: null, error: null, errorCode: null })

    const parameters = new URLSearchParams()
    const boundSnapshots = [origin, destination].flatMap(p => p.kind === 'stop' && p.snapshotId ? [p.snapshotId] : [])
    if (boundSnapshots.some(id => id !== snapshotId)) {
      setJourney({ ...IDLE_JOURNEY, status: 'error', error: 'La publication a changé. Sélectionnez à nouveau les arrêts publiés.' })
      return
    }
    if (snapshotId) parameters.set('snapshot', snapshotId)
    const addPoint = (prefix: 'origin' | 'destination', point: MapPoint) => {
      // A published stop is sent by identity so the server answers with the name
      // it holds; anything else is a raw coordinate pair, never a guessed address.
      if (point.kind === 'stop' && point.stopId) {
        parameters.set(prefix, point.stopId)
        return
      }
      parameters.set(`${prefix}_lat`, point.lat.toFixed(6))
      parameters.set(`${prefix}_lon`, point.lng.toFixed(6))
    }
    addPoint('origin', origin)
    addPoint('destination', destination)
    parameters.set('at', new Date(departAt * 1000).toISOString())
    parameters.set('max_walk_m', String(ROUTE_MAX_WALK_M))
    const activeNetworks = MOBILITY_IDS.filter((network) => searchPreferences.mobility.networks[network])
    parameters.set('networks', activeNetworks.join(','))

    const result = await fetchApi(`/api/journeys?${parameters.toString()}`)
    // Un calcul plus ancien que le dernier ne doit ni afficher ni annoncer son résultat.
    if (!isLatestRequest('journey', id)) return
    if (!result.ok) {
      if (snapshotUnavailable(result)) {
        const snapshotNotice = result.code === 'NOT_PUBLISHED'
          ? 'Aucun jeu de transport publié. Le calcul sur tracés vérifiés fonctionne localement.'
          : 'Le serveur d’horaires est indisponible. Le calcul sur tracés vérifiés fonctionne localement.'
        setJourney({ status: 'ready', search: null, error: null, errorCode: null, snapshotNotice })
        announce(snapshotNotice)
        return
      }
      const message = journeyErrorMessage(result.code)
      setJourney({ status: 'error', search: null, error: message, errorCode: result.code })
      announce(message)
      return
    }
    const parsed = parseJourneysPayload(result.payload)
    if (!parsed.ok) {
      setJourney({ status: 'error', search: null, error: parsed.reason, errorCode: null })
      announce(parsed.reason)
      return
    }
    const expected = snapshotId ?? previousSnapshot.current
    if (expected && parsed.value.snapshotId !== expected) {
      setJourney({ ...IDLE_JOURNEY, status: 'error', error: 'Les horaires reçus concernent une autre publication.' })
      return
    }
    let unclassifiedExcluded = 0
    let disabledNetworkExcluded = 0
    const filteredResults = parsed.value.results.filter((candidate) => {
      const network = mobilityFromLabel(`${candidate.routeShortName ?? ''} ${candidate.routeLongName ?? ''} ${candidate.routeId}`)
      if (network) {
        if (activeNetworks.includes(network)) return true
        disabledNetworkExcluded += 1
        return false
      }
      if (activeNetworks.length === MOBILITY_IDS.length) return true
      unclassifiedExcluded += 1
      return false
    })
    const filterNotes = [
      disabledNetworkExcluded > 0
        ? `${disabledNetworkExcluded} course${disabledNetworkExcluded > 1 ? 's' : ''} appartenant à un réseau désactivé ${disabledNetworkExcluded > 1 ? 'ont été écartées' : 'a été écartée'}.`
        : null,
      unclassifiedExcluded > 0
        ? `${unclassifiedExcluded} course${unclassifiedExcluded > 1 ? 's' : ''} sans réseau identifiable ${unclassifiedExcluded > 1 ? 'ont été écartées' : 'a été écartée'} avec les filtres actifs.`
        : null,
    ].filter(Boolean)
    const filteredSearch: JourneySearch = {
      ...parsed.value,
      results: filteredResults,
      reason: filteredResults.length > 0 ? 'DIRECT_RIDE_FOUND' : 'NO_DIRECT_SERVICE',
      message: filteredResults.length === 0
        ? parsed.value.results.length > 0
          ? 'Aucune course directe ne correspond aux réseaux actuellement activés.'
          : 'Aucune course directe déclarée par le service horaires. Le calcul sur tracés vérifiés est présenté séparément lorsqu’il est disponible.'
        : parsed.value.message,
      nextServiceDate: parsed.value.results.length > 0 && filteredResults.length === 0 ? null : parsed.value.nextServiceDate,
      limitations: [parsed.value.limitations, ...filterNotes].filter(Boolean).join(' ') || null,
    }
    setJourney({ status: 'ready', search: filteredSearch, error: null, errorCode: null })
    const found = filteredSearch.results.length
    announce(
      found > 0
        ? `${found} course${found > 1 ? 's' : ''} directe${found > 1 ? 's' : ''} déclarée${found > 1 ? 's' : ''} trouvée${found > 1 ? 's' : ''} avec les réseaux autorisés.`
        : 'Aucune course directe identifiée avec les réseaux autorisés. Le calcul sur tracés vérifiés reste affiché séparément si disponible.',
    )
  }, [beginRequest, isLatestRequest, preferences, departAt, snapshotId, stepFreeOnly])

  /** Un geste qui complète un trajet va jusqu’au calcul, sans s’arrêter au
   *  milieu : c’est la règle « aucun bouton mort ». */
  function completeJourneyIfReady(next: Partial<Record<RoutePointKey, MapPoint>>) {
    const origin = next.origin ?? null
    const destination = next.destination ?? null
    if (origin && destination) void runJourneySearch(origin, destination)
  }

  async function submitRoute(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const origin = routePoints.origin
    const destination = routePoints.destination
    const hasOrigin = Boolean(origin || documentaryEndpoints.origin)
    const hasDestination = Boolean(destination || documentaryEndpoints.destination)
    if (!hasOrigin || !hasDestination) {
      announce('Choisissez un départ et une destination avant de continuer.')
      return
    }
    if (origin && destination && !documentaryEndpoints.origin && !documentaryEndpoints.destination) {
      await runJourneySearch(origin, destination)
      return
    }
    if (stepFreeOnly) {
      announce('Les propositions documentaires ne permettent pas de certifier un parcours sans marches. Désactivez ce filtre pour consulter les candidats à vérifier.')
      return
    }
    if (!(preferences.mobility.networks.ddd || preferences.mobility.networks.aftu_tata)) {
      announce('Activez DDD ou AFTU / TATA pour rechercher un parcours bus documentaire.')
      return
    }
    beginRequest('journey')
    setJourney(IDLE_JOURNEY)
    setRouteAttempted(true)
    setSelectedTripId(undefined)
    setSearchRoute(null)
    announce('Recherche des parcours bus documentaires. Les résultats restent à vérifier.')
  }


  /** « Direct rue » : nouveau partage explicite par le formulaire si disponible,
   *  sinon local. Aucun témoignage n'est certifié par l'Assistant. */
  function publishStreetReport(draft: StreetReportDraft): string | null {
    const assessment = assessStreetReport(draft)
    if (!assessment.ok) return assessment.reason
    const report = createStreetReport(assessment.value)
    if (!report) return 'Indiquez la portion de route concernée pour publier un signalement.'
    // Instant local presentation by Assistant rules, while the shared POST is
    // pending. No background upload of earlier local reports/positions.
    setStreetReports((current) => [report, ...current])
    if (community.sharingAvailable) {
      announce('Forme validée par l’Assistant · partage en cours · constat non vérifié.')
      pendingSharedReports.current.add(report.id)
      void community.publish(assessment.value, () => !withdrawnPendingReports.current.has(report.id)).then((shared) => {
        if (!appMounted.current) return
        setStreetReports((current) => removeStreetReport(current, report.id))
        announce(shared ? `Signalement partagé · visible au maximum ${STREET_REPORT_TTL_MINUTES} minutes · constat non vérifié.` : 'Signalement retiré.')
      }).catch(() => {
        announce(withdrawnPendingReports.current.has(report.id)
          ? 'Retrait partagé non confirmé : le reçu auteur est conservé pour réessayer.'
          : 'Partage non confirmé : signalement conservé sur cet appareil, non vérifié.')
      }).finally(() => {
        pendingSharedReports.current.delete(report.id)
        withdrawnPendingReports.current.delete(report.id)
      })
    } else {
      announce(`Signalement publié sur cet appareil · visible ${STREET_REPORT_TTL_MINUTES} minutes · forme validée, constat non vérifié.`)
    }
    return null
  }

  function deleteStreetReport(id: string) {
    if (streetReports.some((report) => report.id === id)) {
      if (pendingSharedReports.current.has(id)) withdrawnPendingReports.current.add(id)
      setStreetReports((current) => removeStreetReport(current, id))
    } else {
      void community.remove(id).then(() => announce('Signalement retiré.')).catch(() => announce('Retrait non confirmé ; seul l’auteur peut retirer un signalement partagé.'))
    }
  }

  // Expiration exacte, indépendante d'un prochain départ ou de l'onglet ouvert.
  // Le cache historique de 90 minutes est également plafonné à une heure.
  useEffect(() => {
    const purge = () => setStreetReports((current) => {
      const next = current.filter((report) => !isReportExpired(report, Date.now()))
      return next.length === current.length ? current : next
    })
    purge()
    const now = Date.now()
    const deadlines = streetReports.map(streetReportExpiresAt).filter((at): at is number => at !== null && at > now)
    if (deadlines.length === 0) return
    const timer = window.setTimeout(purge, Math.min(...deadlines) - now)
    return () => window.clearTimeout(timer)
  }, [streetReports, countdownNow, traffic.now])

  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key === STREET_REPORT_STORAGE_KEY || event.key === null) setStreetReports(readStreetReports(safeLocalStorage()))
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  // Persistance locale d’après l’état affiché : aucune écriture dans un
  // calcul de mise à jour, et ce qui est affiché est ce qui est stocké.
  useEffect(() => {
    writeStreetReports(safeLocalStorage(), streetReports)
  }, [streetReports])

  useEffect(() => {
    // « Ne pas conserver l'historique des lieux » : la session reste utilitaire,
    // rien n'est écrit sur l'appareil au-delà.
    if (!preferences.privacy.keepPlaceHistory) return
    try {
      window.localStorage.setItem(SAVED_DESTINATIONS_KEY, JSON.stringify(savedDestinations))
    } catch {
      // La destination reste utilisable en mémoire même si le stockage est indisponible.
    }
  }, [savedDestinations, preferences.privacy.keepPlaceHistory])

  useEffect(() => {
    if (!preferences.privacy.keepPlaceHistory) return
    try { safeLocalStorage()?.setItem(ROUTE_FAVORITES_KEY, JSON.stringify(routeFavorites)) } catch { /* session remains usable */ }
  }, [routeFavorites, preferences.privacy.keepPlaceHistory])

  useEffect(() => {
    if (!preferences.privacy.keepPlaceHistory) return
    try { safeLocalStorage()?.setItem(ROUTE_HISTORY_KEY, JSON.stringify(routeHistory)) } catch { /* session remains usable */ }
  }, [routeHistory, preferences.privacy.keepPlaceHistory])

  useEffect(() => {
    if (preferences.privacy.keepPlaceHistory) return
    // Turning off place retention also removes data saved by an earlier session.
    try {
      const storage = safeLocalStorage()
      storage?.removeItem(SAVED_DESTINATIONS_KEY)
      storage?.removeItem(ROUTE_FAVORITES_KEY)
      storage?.removeItem(ROUTE_HISTORY_KEY)
    } catch { /* privacy setting must not break the planner */ }
    setSavedDestinations({})
    setRouteFavorites([])
    setRouteHistory([])
  }, [preferences.privacy.keepPlaceHistory])

  /** Activation automatique du GPS à l'ouverture de l'onglet Alertes
   *  (géolocalisation en direct) — la permission est demandée une fois, puis
   *  la position est réutilisée dans Explorer et Trajet. */
  useEffect(() => {
    if (activeTab !== 'alerts') return
    if (gpsState === 'ready' || gpsState === 'loading') return
    if (gpsState === 'denied') return
    requestLocation('center')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab])

  /** Le GPS et l'IA partagent exactement le même snapshot périssable.
   *  Les déclarations Direct rue restent séparées des incidents confirmés. */
  const alertsNow = Math.max(traffic.now, community.now, countdownNow, Date.now())
  const rankedStreetReports = rankStreetReports([...streetReports, ...community.reports], trafficLocation, alertsNow)
  const activeStreetReports = rankedStreetReports.map(({ report }) => report)
  const rankedAlerts = useMemo<RankedAlert[]>(() => relevantAlerts(
    rankAlerts(traffic.snapshot?.alerts ?? [], trafficLocation, ALERT_PROXIMITY_RADIUS_M, alertsNow), trafficLocation,
  ), [traffic.snapshot, trafficLocation, alertsNow])
  const trafficSummary = communityAwareTrafficSummary(rankedAlerts, rankedStreetReports, trafficLocation, traffic.summaryContext, alertsNow)
  const directRueSummary = communityAwareTrafficSummary(rankedAlerts, rankedStreetReports, null, traffic.summaryContext, alertsNow)
  const trafficNotifications = useTrafficNotifications(rankedAlerts, rankedStreetReports, trafficLocation, alertsNow)
  const visibleToast = toast ?? trafficNotifications.notice?.message ?? null
  const aiSummaryFr = trafficSummary.fr
  const aiSummaryWo = trafficSummary.wo
  const summaryDeadlines = [nextTrafficExpiry(traffic.snapshot, alertsNow), nextCommunityExpiry(activeStreetReports, alertsNow)]
    .filter((at): at is number => at !== null)
  const trafficSummaryValidUntil = new Date(summaryDeadlines.length ? Math.min(...summaryDeadlines) : alertsNow + TRAFFIC_ALERT_TTL_MS).toISOString()

  const visibleSources = exploreFilter === 'all'
    ? NETWORK_SOURCES
    : NETWORK_SOURCES.filter((network) => network.id === exploreFilter)

  // La carte accompagne Explorer et Trajet : le calcul multimodal reste visible
  // pendant la recherche, sans remplacer les géométries du réseau.
  const mapVisible = activeTab === 'explore' || (activeTab === 'route' && !hoursOnly)
  const showStopCard = mapVisible

  const routingOptions = useMemo(() => ({
    departAt, modes: MOBILITY_IDS.filter(id => preferences.mobility.networks[id]),
    walkSpeedMpm: walkSpeedOf(preferences.mobility.walkSpeed), maxWalkPerLegM: accessRadiusOf(preferences.mobility.accessRadius),
    transferBufferSeconds: preferences.mobility.transferBufferMin * 60, stepFreeOnly, maxChanges,
  }), [departAt, preferences.mobility, stepFreeOnly, maxChanges])
  const lookup = useMemo(() => passengerLookup(routingOptions, edition.network), [routingOptions, edition.network])
  // The selected itinerary is the single canonical input for the list, speech and map.
  const journeyPlan = useMemo(() => !hoursOnly && routePoints.origin && routePoints.destination && !searchRoute
    ? planDakarJourney(routePoints.origin, routePoints.destination, routingOptions, edition.network) : null, [hoursOnly, routePoints, routingOptions, searchRoute, edition.network])
  const candidateNetworkCodes = useMemo(() => [
    ...(preferences.mobility.networks.ddd ? ['ddd'] : []),
    ...(preferences.mobility.networks.aftu_tata ? ['aftu', 'tata'] : []),
    ...(preferences.mobility.networks.ter ? ['ter'] : []),
    ...(preferences.mobility.networks.brt ? ['brt'] : []),
  ], [preferences.mobility.networks.ddd, preferences.mobility.networks.aftu_tata, preferences.mobility.networks.ter, preferences.mobility.networks.brt])
  const geographicCandidateOrigin = useMemo(() => candidateEndpointForPoint(routePoints.origin), [routePoints.origin])
  const geographicCandidateDestination = useMemo(() => candidateEndpointForPoint(routePoints.destination), [routePoints.destination])
  const candidateOrigin = documentaryEndpoints.origin ?? geographicCandidateOrigin
  const candidateDestination = documentaryEndpoints.destination ?? geographicCandidateDestination
  const candidateRequestKey = useMemo(() => candidateBusRequestIdentity({
    origin: candidateOrigin,
    destination: candidateDestination,
    maxChanges,
    networkCodes: candidateNetworkCodes,
  }), [candidateOrigin, candidateDestination, maxChanges, candidateNetworkCodes])
  // Discard candidate data as soon as its endpoint/network/change-limit identity no longer matches.
  const currentCandidateBusPlan = routeAttempted && !stepFreeOnly && candidateBusPlanState?.requestKey === candidateRequestKey
    ? candidateBusPlanState.plan : null
  // One evidence-aware collection for all three engines; groups are never globally ranked together.
  const routeResultGroups = useMemo(() => collectRouteResultGroups({
    verified: journeyPlan,
    published: routeAttempted && journey.status === 'ready' ? journey.search : null,
    candidates: currentCandidateBusPlan,
  }), [journeyPlan, routeAttempted, journey.status, journey.search, currentCandidateBusPlan])
  const routeResultCounts = useMemo(() => ({
    verified: routeResultGroups.verified.filter(result => result.kind === 'verified').length,
    publishedDirect: routeResultGroups.publishedDirect.length,
    candidates: routeResultGroups.candidates.filter(result => result.kind === 'candidate').length,
  }), [routeResultGroups])
  const selectedTrip = journeyPlan?.ok ? (selectedTripId ? journeyPlan.options.find(t => t.id === selectedTripId) : journeyPlan.options[0]) : undefined
  const journeyFocus = activeTab === 'route' && !hoursOnly && !pickingPoint && Boolean(routePoints.origin && routePoints.destination)
  const mapPortion = journeyPlan && !journeyPlan.ok && portionChoice?.result === journeyPlan
    ? journeyPlan.mapSections?.find(s => s.id === portionChoice.id) : undefined
  const overlay = useMemo(() => journeyFocus && mapPortion ? mapBusSection(mapPortion) : mapItinerary(journeyFocus ? selectedTrip : undefined), [journeyFocus, selectedTrip, mapPortion])
  const announcedPlanRef = useRef<string>()
  useEffect(() => {
    if (!selectedTrip || !preferences.accessibility.announceResults || !speechSynthesisSupported()) return
    const message = tripSummary(selectedTrip)
    if (announcedPlanRef.current !== message) speak({ text: message, lang: preferences.language.interface })
    announcedPlanRef.current = message
  }, [selectedTrip, preferences.accessibility.announceResults, preferences.language.interface])

  // Le paquet hors ligne est préparé une fois par session quand l'usager l'a
  // accepté : aucun réseau n'est exigé, aucun échec n'est affiché en face.
  useEffect(() => {
    if (!preferences.offline.autoDownload) return
    if (offlinePackState().available) return
    const result = saveOfflinePack()
    if (result.ok) announce(`Préparation hors ligne : ${result.summary.stops} arrêts et ${result.summary.lines} lignes enregistrés sur cet appareil.`)
  }, [preferences.offline.autoDownload])

  // Les réglages d'accessibilité posent des variables et des attributs sur la
  // coquille ; sans eux, l'écran Paramètres afficherait des interrupteurs
  // décoratifs. Les valeurs vides sont retirées pour ne rien casser.
  const accessibility = Object.fromEntries(Object.entries(accessibilityStyle(preferences)).filter(([, value]) => value !== ''))

  // Rappels stables pour la carte mémorisée : un tic de l’horloge ne la redessine pas.
  const stableMapPick = useStableCallback(handleMapPick)
  const stableOpenStop = useStableCallback((stop: PublishedStop) => void openStop(stop))
  const stableCorridorStop = useStableCallback(handleSelectCorridorStop)

  return (
    <main
      className={`app-shell tab-${activeTab} theme-${theme}${mapVisible ? '' : ' is-map-hidden'}${viewportLock.keyboardOpen ? ' is-keyboard-open' : ''}`}
      data-contrast={preferences.accessibility.contrast}
      data-motion={preferences.accessibility.reduceMotion ? 'reduced' : 'full'}
      data-font-scale={preferences.accessibility.fontScale}
      style={{ ...(shellHeightStyle(viewportLock.height) ?? {}), ...accessibility } as CSSProperties}
    >
      {mapVisible && (
      <section className="map-stage" aria-label="Carte de Dakar">
        <TransitMap
          location={location}
          routePoints={routePoints}
          searchRoute={searchRoute}
          pickingPoint={pickingPoint}
          recenterTo={recenterTo}
          zoomAction={zoomAction}
          onChoosePoint={stableMapPick}
          publishedStops={mappablePublishedStops}
          selectedStopId={selectedStop?.stopId ?? null}
          coverage={dataAvailable ? network?.snapshot?.bounds ?? null : null}
          showCoverage={showCoverage}
          onSelectStop={stableOpenStop}
          initialBounds={DAKAR_REGION_BOUNDS}
          layers={networkLayers}
          corridorLines={visibleCorridorLines}
          corridorStops={visibleCorridorStops}
          highlightedRouteSegments={overlay.segments}
          highlightedChanges={overlay.changes}
          highlightedCalls={overlay.calls}
          journeyFocus={journeyFocus}
          onSelectCorridorStop={stableCorridorStop}
        />

        <div className="map-heading-overlay">
          <div className="map-place-chip">
            <span className="place-icon"><MapPin size={15} /></span>
            <span>Dakar</span>
            <span className="place-separator" />
            <span className="place-country">Sénégal</span>
          </div>
        </div>

        <div className="map-actions-top">
          <button
            className={`map-tool-button${layersOpen ? ' is-open' : ''}`}
            type="button"
            aria-expanded={layersOpen}
            aria-label="Couches"
            aria-controls="map-layers"
            onClick={() => setLayersOpen((open) => !open)}
          >
            <Layers3 size={17} />
            <span>Couches</span>
            <ChevronDown size={14} className="layers-chevron" />
          </button>
          {layersOpen && (
            <div className="layers-popover" id="map-layers">
              <div className="popover-heading">
                <div><span className="eyebrow">AFFICHAGE</span><strong>Couches du réseau</strong></div>
                <button type="button" className="icon-button popover-close" aria-label="Fermer les couches" onClick={() => setLayersOpen(false)}><X size={17} /></button>
              </div>
              <p className="popover-note">Un nombre sur un marqueur indique plusieurs points. Touchez-le pour choisir un arrêt ou un repère.</p>
              <div className="layer-options">
                {NETWORK_SOURCES.map((network) => (
                  <label className={`layer-option${isMobilityId(network.id) ? ` mobility-${network.id}` : ''}`} key={network.id}>
                    <input type="checkbox" checked={networkLayers[network.id]} onChange={() => toggleNetwork(network.id)} />
                    <span className={`layer-icon layer-icon-${network.id}${isMobilityId(network.id) ? ` mobility-tile mobility-${network.id}` : ''}`}><NetworkIcon id={network.id} size={16} /></span>
                    <span className="layer-label">{network.label}</span>
                  </label>
                ))}
              </div>
              {dataAvailable && (
                <label className="layer-option">
                  <input type="checkbox" checked={showCoverage} onChange={() => setShowCoverage((shown) => !shown)} />
                  <span className="layer-icon layer-icon-published"><Database size={16} /></span>
                  <span className="layer-label">Périmètre publié</span>
                </label>
              )}
            </div>
          )}
        </div>

        {pickingPoint && (
          <div className="map-pick-banner" role="status">
            <MapPin size={16} />
            <span>
              {pendingShortcut
                ? `Touchez la carte pour définir ${DESTINATION_SHORTCUTS.find((shortcut) => shortcut.id === pendingShortcut)?.label ?? 'votre adresse'}`
                : `Choisissez ${pickingPoint === 'origin' ? 'un point de départ' : 'une destination'} sur la carte`}
            </span>
            <button type="button" aria-label="Annuler la sélection" onClick={cancelPointSelection}><X size={16} /></button>
          </div>
        )}

        {activeTab === 'explore' && (
          <div className="map-mobility-legend map-mobility-legend-compact" aria-label="Code couleur des mobilités">
            <span className="map-mobility-legend-title">Réseaux</span>
            <div className="map-mobility-legend-row">
              {MOBILITY_IDS.map((id) => (
                <button
                  key={id}
                  type="button"
                  className="map-legend-badge-button"
                  onClick={() => { triggerHaptic(10); handleSelectExploreNetwork(id) }}
                  aria-label={`Voir le réseau ${id === 'aftu_tata' ? 'AFTU' : id.toUpperCase()}`}
                >
                  <MobilityBadge id={id}>{id === 'aftu_tata' ? 'AFTU' : undefined}</MobilityBadge>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="map-controls" aria-label="Contrôles de la carte">
          <button type="button" className="map-control" aria-label="Zoom avant" onClick={() => zoomMap(1)}><Plus size={17} /></button>
          <button type="button" className="map-control" aria-label="Zoom arrière" onClick={() => zoomMap(-1)}><Minus size={17} /></button>
          <span className="control-divider" />
          <button
            type="button"
            className={`map-control locate-control${gpsState === 'ready' ? ' is-located' : ''}`}
            aria-label={gpsState === 'loading' ? 'Localisation en cours' : 'Me localiser'}
            onClick={() => requestLocation()}
            disabled={gpsState === 'loading'}
          >
            <LocateFixed size={18} className={gpsState === 'loading' ? 'is-spinning' : ''} />
          </button>
        </div>

      </section>
      )}

      <aside className="sidebar" aria-label="Dakar Bus">
        <div className="sidebar-top">
          <header className="brand-row">
            <div className="brand-lockup">
              <div className="brand-symbol" aria-hidden="true"><BusFront size={22} strokeWidth={2} /></div>
              <div className="brand-name-wrap">
                <span className="brand-name">dakar<span>bus</span></span>
                <span className="brand-subtitle">LA MOBILITÉ, EN CLAIR</span>
              </div>
            </div>
            <div className="brand-actions">
              <button
                type="button"
                className="theme-toggle-button"
                aria-label={theme === 'dark' ? 'Passer au mode clair' : 'Passer au mode sombre'}
                aria-pressed={theme === 'dark'}
                title={theme === 'dark' ? 'Passer au mode clair' : 'Passer au mode sombre'}
                onClick={toggleTheme}
              >
                {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
              </button>
              {/* Le badge ouvre le mode d’emploi : un bouton de plus qui ne fait
                  rien serait un bouton mort. */}
              <button
                type="button"
                className="profile-button"
                aria-label="À propos de Dakar Bus : mode d’emploi"
                onClick={() => { triggerHaptic(8); setActiveTab('settings'); setConsoleOpen(false); announce('Mode d’emploi et conditions d’utilisation dans Paramètres.') }}
              >
                <span>DB</span>
              </button>
              <AssistantChat context={{
                passengerRoute: lookup,
                publishedAvailable: dataAvailable,
                adminOnline: governance.status === 'ready',
                nextDepartureAt: assistantScheduleFromJourney(journey.search, countdownNow),
                userLocation: trafficLocation
                  ? { lat: trafficLocation.lat, lon: trafficLocation.lng, accuracyM: trafficLocation.accuracy }
                  : null,
                trafficSummaryFr: aiSummaryFr || null,
                trafficSummaryWo: aiSummaryWo || null,
                trafficSummaryValidUntil,
              }} onOpenJourney={openAssistantJourney} />
            </div>
          </header>

          <nav className="desktop-tabs" aria-label="Navigation principale" role="tablist">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === item.id}
                  className={`nav-tab${activeTab === item.id ? ' active' : ''}`}
                  onClick={() => { triggerHaptic(8); setActiveTab(item.id); setPickingPoint(null); setPendingShortcut(null); setPickReturnTab(null); setLayersOpen(false) }}
                >
                  <Icon size={16} strokeWidth={1.9} />
                  <span>{item.label}</span>
                  {null}

                </button>
              )
            })}
          </nav>
        </div>

        {/* La fiche d’arrêt n’accompagne que les onglets qui manipulent des
            arrêts (carte/exploration et calcul d’itinéraire). */}
        {showStopCard && selectedStop && (
          <StopCard
            stop={selectedStop}
            onClose={() => { setSelectedStop(null); setSelectedStopError(null) }}
            onUseAsOrigin={() => useStopAsRoutePoint(selectedStop, 'origin')}
            onUseAsDestination={() => useStopAsRoutePoint(selectedStop, 'destination')}
          />
        )}
        {showStopCard && selectedStopError && (
          <div className="stop-card stop-card-error" role="status">
            <AlertTriangle size={15} />
            <span>{selectedStopError}</span>
            <button type="button" aria-label="Fermer" onClick={() => setSelectedStopError(null)}><X size={15} /></button>
          </div>
        )}

        <div className="panel-content" key={activeTab}>
          {activeTab === 'explore' && (
            <ExplorerPanel
              busEdition={{ day: departureInput.slice(0, 10), snapshot: reviewedSnapshot, network: edition.network, rediscover: loadPublishedNetwork }}
              gpsState={gpsState}
              gpsMessage={gpsMessage}
              location={location}
              onLocate={() => requestLocation()}
              onRequestProximity={requestProximity}
              dataAvailable={dataAvailable}
              nearby={nearby}
              onSelectStop={(stop) => void openStop(stop)}
              onFocusNearbyStop={focusNearbyStop}
              search={search}
              onSearchChange={setSearch}
              onSearchSubmit={handleSearchSubmit}
              onClearSearch={clearSearch}
              searchInputRef={searchInputRef}
              savedDestinations={savedDestinations}
              onChooseShortcut={chooseDestinationShortcut}
              selectedNetwork={selectedExploreNetwork}
              onSelectNetwork={handleSelectExploreNetwork}
            />
          )}

          {activeTab === 'route' && (
            <>
              {!hoursOnly && routeSearchOpen && search.trim() && (
                <UniversalSearchCard
                  query={search}
                  answer={assistantAnswer?.traffic ? { ...assistantAnswer, answer: answerAssistant(assistantAnswer.question, {
                    passengerRoute: lookup, publishedAvailable: dataAvailable, adminOnline: governance.status === 'ready',
                    trafficSummaryFr: aiSummaryFr, trafficSummaryWo: aiSummaryWo, trafficSummaryValidUntil,
                  }, alertsNow) } : assistantAnswer}
                  search={stopSearch}
                  onRetry={() => askUniversalSearch(search)}
                  onClear={clearSearch}
                  onSelectPublishedStop={(stop) => void openStop(stop)}
                  onSelectReferenceStop={handleSelectCorridorStop}
                  dataAvailable={dataAvailable}
                />
              )}
              <RoutePanel
                searchOpen={routeSearchOpen} onOpenSearch={openRouteSearch} onCloseSearch={() => setRouteSearchOpen(false)}
                routeFavorites={routeFavorites} routeHistory={routeHistory}
                onPinFavorite={pinRouteFavorite} onChooseFavorite={chooseRouteFavorite}
                onRemoveFavorite={removeRouteFavorite} onChooseHistory={chooseRouteHistory}
                historyEnabled={preferences.privacy.keepPlaceHistory}
                routePoints={routePoints}
                documentaryPoints={documentaryEndpoints}
                candidateOrigin={candidateOrigin}
                candidateDestination={candidateDestination}
                documentaryGraphNotice={documentaryGraphStatus === 'loading' ? 'Chargement des arrêts documentaires…' : documentaryGraphStatus === 'unavailable' ? 'Référentiel documentaire indisponible. Les arrêts non chargés ne sont pas supposés absents.' : documentaryGraphStatus === 'partial' ? `Référentiel partiel : ${documentaryUnavailableNetworks.join(', ')} non chargé(s). Leurs arrêts ne sont pas supposés absents.` : ''}
                pickingPoint={pickingPoint}
                routeAttempted={routeAttempted}
                stopOptions={routeStopOptions}
                snapshotId={dataAvailable ? network?.snapshot?.snapshotId : undefined}
                onSelectPoint={startPointSelection}
                onSelectStop={selectRoutePoint}
                onUseLocation={() => requestLocation('origin')}
                onSwap={swapRoutePoints}
                onClearPoint={clearRoutePoint}
                onSubmit={submitRoute}
                onToggleNetwork={(id) => {
                  const nextPreferences = updatePreferences('mobility', {
                    networks: { ...preferences.mobility.networks, [id]: !preferences.mobility.networks[id] },
                  })
                  if (!hoursOnly && routeAttempted && routePoints.origin && routePoints.destination) {
                    void runJourneySearch(routePoints.origin, routePoints.destination, nextPreferences)
                  }
                }}
                journey={journey}
                routeResultCounts={routeResultCounts}
                onCandidateBusPlan={reportCandidateBusPlan}
                candidateRequestKey={candidateRequestKey}
                preferences={preferences}
                onChooseSection={({ from, to, tripId }) => {
                  setDocumentaryEndpoints({})
                  setRoutePoints({ origin: endpointOf(from, snapshotId), destination: endpointOf(to, snapshotId) })
                  setSelectedTripId(tripId)
                  setPickingPoint(null); setRouteAttempted(false); setJourney(IDLE_JOURNEY)
                  announce(`Trajet recalculé entre ${from.name} et ${to.name}. Les accès non vérifiés ne sont pas inclus.`)
                }}
                maxChanges={maxChanges} onMaxChanges={setMaxChanges} editionNotice={edition.notice}
                journeyPlan={journeyPlan} shownPortion={mapPortion?.id}
                onShowPortion={id => setPortionChoice(journeyPlan && id !== mapPortion?.id ? { result: journeyPlan, id } : undefined)}
                departureInput={departureInput}
                onDepartureChange={value => { beginRequest('journey'); setSelectedTripId(undefined); setDepartureInput(value); setRouteAttempted(false); setJourney(IDLE_JOURNEY) }}
                selectedId={selectedTrip?.id} onSelectTrip={setSelectedTripId}
                stepFreeOnly={stepFreeOnly} onStepFreeChange={value => { beginRequest('journey'); setJourney(IDLE_JOURNEY); setRouteAttempted(false); setStepFreeOnly(value) }}
              />
              {!hoursOnly && routeSearchOpen && <HistoricalPlanner origin={routePoints.origin} destination={routePoints.destination} preferences={preferences} />}
            </>
          )}

          {activeTab === 'alerts' && (
            <AlertsPanel
              view={alertsView}
              onViewChange={setAlertsView}
              streetReports={activeStreetReports}
              communitySharing={community.sharingAvailable}
              now={alertsNow}
              location={trafficLocation}
              gpsState={gpsState === 'ready' && !trafficLocation ? 'error' : gpsState}
              gpsMessage={gpsState === 'ready' && !trafficLocation ? 'Position GPS à actualiser. Réessayez la localisation.' : gpsMessage}
              rankedAlerts={rankedAlerts}
              aiSummaryFr={alertsView === 'street' ? directRueSummary.fr : aiSummaryFr}
              aiSummaryWo={alertsView === 'street' ? directRueSummary.wo : aiSummaryWo}
              trafficContext={traffic.summaryContext}
              onLocate={() => requestLocation()}
              onSubmitStreetReport={publishStreetReport}
              onRemoveStreetReport={deleteStreetReport}
            />
          )}

          {activeTab === 'settings' && (
            <>
              <SettingsPreferences
                preferences={preferences}
                onNotify={announce}
                onClearSavedPlaces={() => setSavedDestinations({})}
              />
              <SettingsHelpSection />
              <SettingsDisclosure title="État des données">
                <ReadApiCard published={published} dataAvailable={dataAvailable} onRefresh={() => void loadPublishedNetwork()} />
                <ReferenceFrequencyCards now={countdownNow} />
                <DataCatalogSection
                  filter={exploreFilter}
                  sources={visibleSources}
                  onFilterChange={setExploreFilter}
                  onToggleLayer={toggleNetwork}
                  layerState={networkLayers}
                  dataAvailable={dataAvailable}
                  lines={lines}
                  onFocusReferenceStop={(stop: CorridorStop) => { setActiveTab('explore'); handleSelectCorridorStop(stop) }}
                />
              </SettingsDisclosure>
              <SettingsDisclosure title="Conditions d’utilisation"><LegalSection /></SettingsDisclosure>
              <SettingsDisclosure title="Mises à jour"><ChangelogSection /></SettingsDisclosure>
              <LocalConsoleSection
                open={consoleOpen}
                onToggle={() => setConsoleOpen((current) => !current)}
                state={governance}
                onReload={() => void loadGovernance()}
              />
            </>
          )}
        </div>

        <footer className="sidebar-footer">
          <div className="footer-truth-mark"><ShieldCheck size={15} /><span>Pas de donnée, pas d’affirmation.</span></div>
          <button type="button" className="footer-link" onClick={() => { setActiveTab('settings'); setConsoleOpen(false) }}>Aide & CGU <ArrowRight size={13} /></button>
        </footer>
      </aside>



      <nav className="mobile-nav" aria-label="Navigation principale">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          return (
            <button
              key={item.id}
              type="button"
              className={`mobile-nav-item${activeTab === item.id ? ' active' : ''}`}
              aria-current={activeTab === item.id ? 'page' : undefined}
              onClick={() => { triggerHaptic(8); setActiveTab(item.id); setPickingPoint(null); setPendingShortcut(null); setPickReturnTab(null); setLayersOpen(false) }}
            >
              <span className="mobile-nav-icon"><Icon size={19} strokeWidth={1.9} />{item.id === 'alerts' && <i />}</span>
              <span>{item.label}</span>
            </button>
          )
        })}
      </nav>

      {visibleToast && <div className="toast-message" role="status"><Info size={16} /><span>{visibleToast}</span><button type="button" aria-label="Fermer le message" onClick={() => { setToast(null); trafficNotifications.dismiss() }}><X size={15} /></button></div>}
    </main>
  )
}

/** État de l’API de lecture : il n’apparaît jamais sur la carte. Il vit dans
 *  l’onglet Paramètres, seul centre d’état des API et d’aide. */
function ReadApiCard({
  published,
  dataAvailable,
  onRefresh,
}: {
  published: PublishedState
  dataAvailable: boolean
  onRefresh: () => void
}) {
  const network = published.network
  const badge = publishedBadge(published)
  return (
    <>
      <div className="governance-list-heading">
        <span>API DE LECTURE · SNAPSHOT PUBLIÉ</span>
        <span className="source-count">/api/network</span>
      </div>
      <div className={`data-honesty-card tone-${badge.tone}`}>
        <div className="honesty-icon"><ShieldCheck size={18} /></div>
        <div className="honesty-copy">
          <div className="honesty-title-row">
            <strong>{dataAvailable ? 'Snapshot publié servi' : 'Affichage vérifié'}</strong>
            <span className={`neutral-status status-${badge.tone}`}><i /> {badge.label}</span>
          </div>
          {published.status === 'idle' || published.status === 'loading' ? (
            <p>Vérification de l’état de publication auprès de l’API locale…</p>
          ) : dataAvailable && network ? (
            <>
              <p>
                {network.dataset?.operator ?? 'Opérateur non précisé'} · version {network.dataset?.datasetVersion ?? 'non précisée'} ·{' '}
                {publishedValidityLabel(network.snapshot?.validityStatus ?? 'UNKNOWN')}
              </p>
              <p className="honesty-meta">
                Snapshot {network.snapshot?.snapshotId} · publié le {formatTimestamp(network.publishedAt)} · aucune position de véhicule.
              </p>
              <button type="button" className="honesty-link" onClick={onRefresh}>Actualiser l’état de publication</button>
            </>
          ) : published.status === 'error' ? (
            <p>{published.error} Démarrer l’API locale avec <code>npm run admin:api</code>. Aucun arrêt n’est affiché.</p>
          ) : network?.available ? (
            <p>
              Un snapshot est {publicationStatusLabel(network.publicationStatus).toLowerCase()} mais la période déclarée
              ne couvre pas aujourd’hui ({publishedValidityLabel(network.snapshot?.validityStatus ?? 'UNKNOWN').toLowerCase()}) :
              rien n’est affiché comme actuel.
            </p>
          ) : (
            <p>Aucun réseau de transport n’est actuellement disponible. Aucun arrêt, horaire ou tracé n’est simulé.</p>
          )}
        </div>
      </div>
    </>
  )
}

function publishedBadge(state: PublishedState): { label: string; tone: 'neutral' | 'published' | 'warning' } {
  if (state.status === 'loading') return { label: 'LECTURE', tone: 'neutral' }
  if (state.status === 'error') return { label: 'INDISPONIBLE', tone: 'warning' }
  if (state.network && isCurrentSnapshot(state.network)) return { label: 'PUBLIÉ', tone: 'published' }
  if (state.network?.available) return { label: 'PÉRIODE DÉPASSÉE', tone: 'warning' }
  return { label: 'EN ATTENTE', tone: 'neutral' }
}

/** Guide de déplacement : carte en tête, recherche claire et raccourcis utiles. */
function ExplorerPanel({
  busEdition,
  gpsState,
  gpsMessage,
  location,
  onLocate,
  onRequestProximity,
  dataAvailable,
  nearby,
  onSelectStop,
  onFocusNearbyStop,
  search,
  onSearchChange,
  onSearchSubmit,
  onClearSearch,
  searchInputRef,
  savedDestinations,
  onChooseShortcut,
  selectedNetwork,
  onSelectNetwork,
}: {
  busEdition: ExplorerBusEdition
  gpsState: GpsState
  gpsMessage: string | null
  location: UserLocation | null
  onLocate: () => void
  onRequestProximity: () => void
  dataAvailable: boolean
  nearby: NearbyState
  onSelectStop: (stop: PublishedStop) => void
  onFocusNearbyStop: (stop: CorridorStop) => void
  search: string
  onSearchChange: (value: string) => void
  onSearchSubmit: (event: FormEvent<HTMLFormElement>) => void
  onClearSearch: () => void
  searchInputRef: { current: HTMLInputElement | null }
  savedDestinations: Partial<Record<DestinationShortcutId, MapPoint>>
  onChooseShortcut: (id: DestinationShortcutId) => void
  selectedNetwork: NetworkId | null
  onSelectNetwork: (id: NetworkId) => void
}) {
  const [proximityOpen, setProximityOpen] = useState(false)
  const [proximityDismissed, setProximityDismissed] = useState(false)
  const [maritimeOpen, setMaritimeOpen] = useState(false)

  useEffect(() => {
    if (gpsState === 'ready' && !proximityDismissed) setProximityOpen(true)
  }, [gpsState, proximityDismissed])

  const nearbyHits = useMemo(() => {
    if (!proximityOpen || gpsState !== 'ready' || !location) return []
    return detectNearbyMobilities({ lat: location.lat, lon: location.lng })
  }, [proximityOpen, gpsState, location])
  const nearbyGroups = useMemo(() => groupNearbyMobilities(nearbyHits), [nearbyHits])
  const missingNearby = absentNearbyLabel(absentNearbyNetworks(nearbyGroups))
  /** Arrêts publiés : garde-fou local à 15 min de marche, même si l’API renvoie plus loin. */
  const publishedNearby = proximityOpen && gpsState === 'ready' && nearby.status === 'ready'
    ? nearby.stops.filter((stop) => typeof stop.distanceM === 'number' && isWithinWalkingLimit(stop.distanceM))
    : []

  function revealNearby() {
    triggerHaptic(10)
    setProximityDismissed(false)
    setProximityOpen(true)
    onRequestProximity()
  }

  const proximityStatus = gpsState === 'loading'
    ? 'Recherche de votre position…'
    : gpsState === 'denied' || gpsState === 'error'
      ? gpsMessage ?? 'Votre position n’est pas disponible.'
      : null

  return (
    <section className="panel explore-guide-panel" aria-label="Guide de déplacement">
      <div className="explore-guide-heading">
        <div>
          <span className="eyebrow">GUIDE DE DÉPLACEMENT</span>
        </div>
        <button type="button" className="text-action explore-locate" onClick={onLocate} disabled={gpsState === 'loading'}>
          <LocateFixed size={16} className={gpsState === 'loading' ? 'is-spinning' : ''} />
          {gpsState === 'loading' ? 'Recherche…' : 'Ma position'}
        </button>
      </div>

      <form className="search-form explore-search-form" role="search" onSubmit={onSearchSubmit}>
        <Search size={18} className="search-icon" aria-hidden="true" />
        <input
          ref={searchInputRef}
          aria-label="Rechercher un arrêt, une station ou une destination"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="On va où ?"
        />
        {search && (
          <button type="button" className="search-clear" aria-label="Effacer la recherche" onClick={onClearSearch}>
            <X size={16} />
          </button>
        )}
        <button type="submit" className="search-submit" aria-label="Rechercher" disabled={!search.trim()}>
          <ArrowRight size={17} />
        </button>
      </form>

      <button
        type="button"
        className={`nearby-mobility-launch${proximityOpen ? ' is-open' : ''}`}
        aria-expanded={proximityOpen}
        aria-controls="nearby-mobility-slot"
        onClick={revealNearby}
        disabled={gpsState === 'loading'}
      >
        <LocateFixed size={14} aria-hidden="true" className={gpsState === 'loading' ? 'is-spinning' : ''} />
        Mobilités à proximité
      </button>

      {/* Espace dédié, sous le bouton uniquement : il se déplie dans sa propre
          zone défilante et ne recouvre ni Mes destinations ni les réseaux. */}
      {proximityOpen && (
        <div className="nearby-mobility-slot" id="nearby-mobility-slot">
          <section className="nearby-mobility-panel" aria-label="Mobilités à proximité">
            <div className="nearby-mobility-head">
              <p className="nearby-mobility-meta" role="status">
                {proximityStatus ?? `Arrêts de référence à 15 min à pied maximum${gpsMessage ? ` · ${gpsMessage}` : ''} · pas de position de véhicule.`}
              </p>
              <button
                type="button"
                className="nearby-mobility-dismiss"
                onClick={() => { setProximityDismissed(true); setProximityOpen(false) }}
              >
                Masquer
              </button>
            </div>

            {gpsState === 'ready' && nearbyGroups.length === 0 && !proximityStatus && (
              <p className="nearby-mobility-status" role="status">Aucune mobilité de référence à 15 min à pied maximum.</p>
            )}

            {nearbyGroups.length > 0 && (
              <div className="nearby-mobility-groups">
                {nearbyGroups.map((group) => (
                  <div
                    key={group.network}
                    className={`nearby-mobility-group mobility-${group.network}`}
                    data-network={group.network}
                  >
                    <div className="nearby-mobility-group-head">
                      <MobilityBadge id={group.network} />
                      <span>{NEARBY_MOBILITY_KIND[group.network]}</span>
                      <small>{group.hits.length}</small>
                    </div>
                    <ul className="nearby-mobility-list">
                      {group.hits.map((hit) => (
                        <li key={hit.stop.id}>
                          <button
                            type="button"
                            className="nearby-mobility-row"
                            onClick={() => onFocusNearbyStop(hit.stop)}
                          >
                            <strong>{hit.stop.name}</strong>
                            <span className="nearby-mobility-lines">
                              {hit.lineNames.length > 0 ? hit.lineNames.join(' · ') : 'Réseau de référence'}
                            </span>
                            <small>{hit.walkMinutes} min à pied</small>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            {missingNearby && gpsState === 'ready' && (
              <p className="nearby-mobility-note">{missingNearby}</p>
            )}

            {dataAvailable && gpsState === 'ready' && nearby.status === 'loading' && (
              <p className="nearby-mobility-status" role="status">Recherche des arrêts publiés…</p>
            )}
            {dataAvailable && gpsState === 'ready' && nearby.status === 'error' && (
              <p className="nearby-mobility-status" role="status">Les arrêts publiés n’ont pas pu être chargés. Les arrêts de référence restent affichés.</p>
            )}
            {publishedNearby.length > 0 && (
              <div className="nearby-mobility-published">
                <strong>Arrêts publiés</strong>
                <ul className="published-stop-list">
                  {publishedNearby.map((stop) => (
                    <li key={stop.stopId}>
                      <button type="button" className="published-stop-row" onClick={() => onSelectStop(stop)}>
                        <span className="stop-row-icon"><MapPin size={17} /></span>
                        <span className="stop-row-copy"><strong>{stop.stopName}</strong></span>
                        <small className="explore-stop-distance">{formatDistance(stop.distanceM) ?? ''}</small>
                        <ArrowRight size={16} />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </div>
      )}

      {/* « Mes destinations » en pastilles compactes au-dessus des réseaux :
          les favoris de l’usager sont atteints immédiatement sans alourdir l’écran. */}
      <div className="destination-shortcuts" aria-label="Destinations enregistrées">
        <strong className="destination-shortcuts-title">Mes destinations</strong>
        <div className="destination-shortcuts-row">
          {DESTINATION_SHORTCUTS.map((shortcut) => {
            const Icon = shortcut.icon
            const isSaved = Boolean(savedDestinations[shortcut.id])
            return (
              <button
                key={shortcut.id}
                type="button"
                className={`destination-shortcut${isSaved ? ' is-saved' : ''}`}
                aria-label={isSaved ? shortcut.goLabel : shortcut.setupLabel}
                title={isSaved ? shortcut.goLabel : shortcut.setupLabel}
                onClick={() => onChooseShortcut(shortcut.id)}
              >
                <Icon size={12} strokeWidth={2} aria-hidden="true" />
                <span>{shortcut.label}</span>
                {isSaved ? <ArrowRight size={11} aria-hidden="true" /> : <Plus size={11} aria-hidden="true" />}
              </button>
            )
          })}
        </div>
      </div>

      <ExploreNetworkLegend selectedNetwork={selectedNetwork} onSelectNetwork={onSelectNetwork} onSelectMaritime={() => setMaritimeOpen(true)} maritimeOpen={maritimeOpen} />
      <ExploreMobilityCountdowns busEdition={busEdition} selectedNetwork={selectedNetwork} onSelectNetwork={onSelectNetwork} onFocusNearbyStop={onFocusNearbyStop} maritimeOpen={maritimeOpen} onToggleMaritime={() => setMaritimeOpen((open) => !open)} />
    </section>
  )
}

function ExploreMobilityCountdowns({
  busEdition,
  selectedNetwork,
  onSelectNetwork,
  onFocusNearbyStop,
  maritimeOpen,
  onToggleMaritime,
}: {
  busEdition: ExplorerBusEdition
  selectedNetwork: NetworkId | null
  onSelectNetwork: (id: NetworkId) => void
  onFocusNearbyStop: (stop: CorridorStop) => void
  maritimeOpen: boolean
  onToggleMaritime: () => void
}) {
  const now = usePassageClock()
  const maritimeFinished = isMaritimeServiceFinished(now)
  const allMobilityServicesFinished = maritimeFinished && MOBILITY_IDS.every((id) => {
    const network = NETWORK_REFERENCE_DATA[id]
    const { start, end } = id === 'brt'
      ? { start: network.serviceStart, end: network.serviceEnd }
      : mobilityServiceWindow(id, now)
    return network.source.verificationStatus === 'VERIFIED_OFFICIAL'
      && getServiceDisplayState(now, start, end).status === 'FINISHED'
  })
  return (
    <section className="network-summary-section" aria-label="État des mobilités">
      {!allMobilityServicesFinished && (
        <div className="network-summary-heading">
          <strong>État des services</strong>
        </div>
      )}
      <ul className="network-summary-list" aria-label="État des services de mobilité">
        {MOBILITY_IDS.map((id) => {
          const network = NETWORK_REFERENCE_DATA[id]
          const referenceNetwork = id === 'ter' || id === 'brt'
          // TER et BRT utilisent leur grille officielle pour afficher un créneau
          // théorique en minutes, sans le présenter comme du temps réel.
          const passage = referenceNetwork ? nextReferencePassage(network.officialFrequencies, now) : null
          const isSelected = selectedNetwork === id
          // The dot describes the network's declared window in Dakar, not a departure at a stop.
          const { start, end } = id === 'brt'
            ? { start: network.serviceStart, end: network.serviceEnd }
            : mobilityServiceWindow(id, now)
          // L'amplitude du réseau peut être confirmée même si aucune fréquence
          // par ligne n'est publiée (DDD/AFTU/TATA). Ne pas confondre les deux.
          const scheduleVerified = network.source.verificationStatus === 'VERIFIED_OFFICIAL'
          const serviceState = scheduleVerified ? getServiceDisplayState(now, start, end) : null
          const status = serviceState?.status ?? 'UNKNOWN'
          const label = serviceState?.label ?? 'Horaires non vérifiés'
          const counting = serviceState?.status === 'ACTIVE' && passage?.status === 'RUNNING'
          return (
            <li className={`network-summary-item network-item-${id} mobility-${id}${isSelected ? ' is-selected' : ''}`} key={id}>
              <button
                type="button"
                className="network-summary-header"
                data-service-status={status}
                title={`Amplitude de référence du réseau (heure de Dakar) : ${label}`}
                aria-pressed={isSelected}
                aria-label={`Afficher le réseau ${id === 'aftu_tata' ? 'AFTU' : network.shortName}`}
                onClick={() => onSelectNetwork(id)}
              >
                <span className={`network-summary-dot is-referenced${counting ? ' is-counting' : ''}`} aria-hidden="true" />
                <span className="network-summary-name">
                  <MobilityBadge id={id}>{id === 'aftu_tata' ? 'AFTU' : network.shortName}</MobilityBadge>
                  {id !== 'aftu_tata' && id !== 'ddd' && network.label !== network.shortName && (
                    <span className="network-summary-fullname">{network.label}</span>
                  )}
                </span>
                {!scheduleVerified
                  ? <span className="network-summary-passage is-unknown" role="status"><strong>Horaires à confirmer</strong></span>
                  : status === 'FINISHED'
                    ? <span className="network-summary-passage is-finished" role="status"><strong>Fin de service</strong></span>
                    : referenceNetwork
                      ? <ReferencePassage passage={passage} now={now} summaryStatus={serviceState!.status} estimated={id === 'brt'} />
                      : <PassBiNetworkCountdown network={id === 'ddd' ? 'DDD' : 'AFTU'} now={now} />}
              </button>
              {isSelected && status !== 'FINISHED' && (
                <div className="network-summary-detail">
                  {referenceNetwork
                    ? id === 'brt'
                      ? <p className="network-summary-loading" role="status">BRT B1 : 21 stations annoncées entre la Préfecture de Guédiawaye et Papa Gueye Fall, avec un service quotidien de 06:00 à 21:00. Fréquences publiées : 6 min du lundi au samedi ; 10 min de 06:00 à 11:00 puis 7 min de 11:00 à 21:00 le dimanche et les jours fériés. Un schéma réseau 2025 et le référentiel cartographique du projet présentent 23 points d’infrastructure sur B1 : cet écart n’est pas résolu. La liste active et les deux sens ne sont pas raccordés avec assez de certitude pour publier des passages par station.</p>
                      : <>
                        <ul className="network-reference-periods" aria-label="Fréquences TER publiées">
                          {network.officialFrequencies.map((frequency, index) => (
                            <li key={`${frequency.routeSegment ?? 'ter'}-${frequency.days.join('-')}-${index}`}>
                              <strong>{frequency.scope}</strong> : {frequency.label} ({frequency.days.includes('SUN') ? 'dimanches et jours fériés' : 'lundi au samedi'})
                            </li>
                          ))}
                        </ul>
                        <ReferenceStationBoard network="ter" now={now} onSelectStop={onFocusNearbyStop} />
                      </>
                    : <Suspense fallback={<p className="network-summary-loading" role="status">Chargement des horaires…</p>}><BusLineScheduleBoard now={now} network={id} published={busEdition} /></Suspense>}
                  {id === 'ter' && <PassBiCountdownBoard network="TER" now={now} />}
                </div>
              )}
            </li>
          )
        })}
        <li className={`network-summary-item network-item-maritime mobility-maritime${maritimeOpen ? ' is-selected' : ''}`}>
          <button
            type="button"
            className="network-summary-header"
            data-service-status={maritimeFinished ? 'FINISHED' : undefined}
            aria-pressed={maritimeOpen}
            aria-expanded={maritimeOpen}
            aria-label={maritimeFinished ? 'Fin de service maritime' : 'Afficher les horaires et comptes à rebours de la mobilité maritime'}
            onClick={onToggleMaritime}
          >
            <span className="network-summary-dot is-referenced" aria-hidden="true" />
            <span className="network-summary-name"><span className="maritime-mobility-badge">MARITIME</span></span>
            <MaritimeFerrySummary now={now} />
          </button>
          {maritimeOpen && !maritimeFinished && (
            <div className="network-summary-detail">
              <MaritimeFerryBoard />
            </div>
          )}
        </li>
      </ul>
    </section>
  )
}

function inactivePassageClass(status?: ServiceDisplayStatus) {
  return status === 'FINISHED' ? ' is-finished' : status === 'UPCOMING' ? ' is-upcoming' : ''
}

/**
 * État de service d'un passage, avec le libellé voyageur associé.
 *
 * Le STATUT est résolu exactement comme avant la correction : `summaryStatus`
 * (amplitude déclarée du réseau) puis, pour un créneau, RUNNING → ACTIVE,
 * BEFORE_SERVICE → UPCOMING, tout le reste → FINISHED. Aucun appelant ne voit
 * donc son état changer.
 *
 * Seul le TEXTE du `<strong>` change, et seulement quand le service est
 * réellement terminé ou pas encore ouvert :
 *   - service rendu (ACTIVE)           → décompte vert, inchangé ;
 *   - service terminé (FINISHED)       → « Fin de service » ;
 *   - reprise annoncée (UPCOMING)      → « Reprise dans N min ».
 * Une fenêtre déclarée fermée ou imminente ne remplace le texte que s'il reste
 * un créneau à venir (`BEFORE_SERVICE`) ; un passage `RUNNING` garde son
 * décompte, même si l'amplitude déclarée vient de se fermer.
 */
function passageServiceState(
  passage: NextPassage | null,
  summaryStatus?: ServiceDisplayStatus,
  windowState?: ServiceDisplayState,
): ServiceDisplayState {
  // Statut : résolution d'origine, inchangée.
  let status: ServiceDisplayStatus = summaryStatus ?? 'FINISHED'
  if (passage && (!summaryStatus || summaryStatus === 'ACTIVE')) {
    status = passage.status === 'RUNNING' ? 'ACTIVE'
      : passage.status === 'BEFORE_SERVICE' ? 'UPCOMING'
        : 'FINISHED'
  }
  // Amplitude déclarée active (carte réseau) : le texte reste le décompte
  // d'origine, même si le dernier départ de la journée est déjà parti. La
  // carte parle du réseau, pas d'une gare : son en-tête est ACTIVE, donc son
  // passage ne peut pas annoncer une fin de service.
  if (summaryStatus === 'ACTIVE') {
    return { status, label: serviceDisplayLabel('ACTIVE'), showCountdown: true }
  }
  // Service déclaré fermé ou reprise annoncée : on annonce le service, pas un
  // créneau qui appartiendrait à une autre journée.
  if (windowState?.status === 'FINISHED' && passage?.status !== 'RUNNING') {
    return { status: 'FINISHED', label: serviceDisplayLabel('FINISHED'), showCountdown: false }
  }
  if (windowState?.status === 'UPCOMING' && passage?.status !== 'RUNNING') {
    const minutes = windowState.minutesUntilStart ?? passage?.minutes ?? null
    return {
      status: 'UPCOMING',
      label: serviceDisplayLabel('UPCOMING', minutes),
      showCountdown: false,
      ...(minutes === null ? {} : { minutesUntilStart: minutes }),
    }
  }
  if (status === 'UPCOMING') {
    const minutes = passage?.minutes ?? null
    return {
      status,
      label: serviceDisplayLabel('UPCOMING', minutes),
      showCountdown: false,
      ...(minutes === null ? {} : { minutesUntilStart: minutes }),
    }
  }
  if (status === 'ACTIVE') return { status, label: serviceDisplayLabel('ACTIVE'), showCountdown: true }
  return { status, label: serviceDisplayLabel('FINISHED'), showCountdown: false }
}

/** Only the network summary takes its colour from today's service window.
 * At a station, a train that departed before closing may still be on its way. */
function ReferencePassage({ passage, now: _now, summaryStatus, windowState, terminus, estimated }: {
  passage: NextPassage | null; now: number; summaryStatus?: ServiceDisplayStatus
  windowState?: ServiceDisplayState; terminus?: boolean; estimated?: boolean
}) {
  const state = passageServiceState(passage, summaryStatus, windowState)
  const status = state.status
  const active = passage && status === 'ACTIVE'
  // Le texte du <strong> suit l'état de service : pas de décompte vert une fois
  // le service terminé, et une reprise annoncée en minutes avant l'ouverture.
  const label = state.showCountdown
    ? passage ? formatPassageCountdown(passage.minutes) : '—'
    : state.label
  const missing = '—'
  const estimateLabel = estimated && passage
    ? `Prochain passage estimé selon la fréquence publiée : ${passage.headwayMinutes} minutes. Ce n'est pas du temps réel.`
    : undefined
  return <span className={`network-summary-passage${summaryStatus ? '' : ' station-board-passage'}${passage ? '' : ' is-undeclared'}${inactivePassageClass(status)}`} role={passage ? 'timer' : undefined} aria-live="off" title={estimateLabel} aria-label={estimated && passage ? 'BRT, passage estimé selon la fréquence publiée, pas du temps réel' : undefined}>
    <strong>{terminus || !passage ? missing : <>{active && <PassageArcs />}{label}</>}</strong>
  </span>
}

function ReferenceStationBoard({ network, now, onSelectStop }: { network: 'ter' | 'brt'; now: number; onSelectStop: (stop: CorridorStop) => void }) {
  const boards = boardLinesForNetwork(network)
    .map((line) => buildStationBoard(line, now))
    .filter((board): board is StationBoard => board !== null)
  // No empty station-board shell: a network without a fully evidenced board
  // must not look like a published timetable with missing rows.
  if (boards.length === 0) return null
  // Une seule amplitude déclarée par réseau : les stations la réutilisent
  // au lieu de déduire un état de service d'un horaire de passage.
  const { start, end } = mobilityServiceWindow(network, now)
  const windowState = getServiceDisplayState(now, start, end)

  return (
    <div className="station-board" aria-label={`Horaires ${network.toUpperCase()} par station`}>
      <p className="station-board-context">{network === 'ter' ? 'Dakar ↔ AIBD · heure de Dakar (UTC+0)' : 'Petersen ↔ Guédiawaye'}</p>
      {boards.map((board) => (
        <div className="station-board-line" key={board.line.id}>
          <div className="station-direction station-direction-outbound">
            <header className="station-direction-title station-board-head">
              <span className="station-direction-kicker">Direction Aller</span>
              <strong className="station-direction-route">{network === 'ter' ? 'Dakar' : 'Petersen'} ➔ {network === 'ter' ? 'AIBD' : 'Guédiawaye'}</strong>
            </header>
            {board.rows.map((row) => (
              <button type="button" className="station-board-row" key={row.stop.id} onClick={() => onSelectStop(row.stop)}>
                <span className="station-board-stop"><strong>{row.stop.name}</strong></span>
                <span className="station-board-passage-stack">
                  
                  
                  <ReferencePassage passage={row.outbound} now={now} windowState={windowState} terminus={row.stop.id === board.destinationStop.id} />
                  {network === 'ter' && row.stop.id === 'ter-diamniadio' && row.outboundAirport && (
                    <span className="station-board-mission">
                      
                      <ReferencePassage passage={row.outboundAirport} now={now} windowState={windowState} />
                    </span>
                  )}
                </span>
              </button>
            ))}
          </div>
          <div className="station-direction station-direction-inbound">
            <header className="station-direction-title station-board-head">
              <span className="station-direction-kicker">Direction Retour</span>
              <strong className="station-direction-route">{network === 'ter' ? 'AIBD' : 'Guédiawaye'} ➔ {network === 'ter' ? 'Dakar' : 'Petersen'}</strong>
            </header>
            {[...board.rows].reverse().map((row) => (
              <button type="button" className="station-board-row" key={row.stop.id} onClick={() => onSelectStop(row.stop)}>
                <span className="station-board-stop"><strong>{row.stop.name}</strong></span>
                <span className="station-board-passage-stack">
                  
                  <ReferencePassage passage={row.inbound} now={now} windowState={windowState} terminus={row.stop.id === board.originStop.id} />
                  {network === 'ter' && row.stop.id === 'ter-diamniadio' && row.inboundAirport && (
                    <span className="station-board-mission">
                      
                      <ReferencePassage passage={row.inboundAirport} now={now} windowState={windowState} />
                    </span>
                  )}
                </span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function ExploreNetworkLegend({
  selectedNetwork,
  onSelectNetwork,
  onSelectMaritime,
  maritimeOpen,
}: {
  selectedNetwork: NetworkId | null
  onSelectNetwork: (id: NetworkId) => void
  onSelectMaritime: () => void
  maritimeOpen: boolean
}) {
  return (
    <section className="explore-network-legend" aria-label="Réseaux de référence">
      <strong className="explore-network-legend-title">Réseaux de références</strong>
      <div className="explore-network-legend-row">
        {MOBILITY_IDS.map((id) => (
          <div className={`explore-network-legend-item mobility-${id}`} key={id}>
            <button
              type="button"
              className="explore-network-legend-button"
              aria-pressed={selectedNetwork === id}
              aria-label={`Afficher les horaires et arrêts ${id === 'aftu_tata' ? 'AFTU' : id.toUpperCase()}`}
              onClick={() => onSelectNetwork(id)}
            >
              <span className="route-coverage-item">
                <MobilityBadge id={id}>{id === 'aftu_tata' ? 'AFTU' : undefined}</MobilityBadge>
                <span className={`route-coverage-bar mobility-${id}`} aria-hidden="true" />
              </span>
            </button>
          </div>
        ))}
        <div className="explore-network-legend-item mobility-maritime">
          <button type="button" className="explore-network-legend-button" aria-pressed={maritimeOpen} aria-label="Afficher les horaires et comptes à rebours maritimes" onClick={onSelectMaritime}>
            <span className="route-coverage-item">
              <span className="maritime-mobility-badge">MARITIME</span>
              <span className="route-coverage-bar mobility-maritime" aria-hidden="true" />
            </span>
          </button>
        </div>
      </div>
      
    </section>
  )
}

const REFERENCE_NETWORK_CARD_IDS = ['ter', 'brt', 'ddd', 'aftu_tata'] as const

function ReferenceFrequencyCards({ now }: { now: number }) {
  return (
    <section className="network-reference-cards-section" aria-label="Fréquences et services de référence">
      <div className="network-reference-cards-heading">
        <strong>Réseaux de référence</strong>
        <span>Service · pas temps réel</span>
      </div>
      <div className="network-reference-cards">
        {REFERENCE_NETWORK_CARD_IDS.map((id) => {
          const network = NETWORK_REFERENCE_DATA[id]
          const Icon = NETWORK_ICONS[id]
          const counts = [
            network.stationCount === null ? null : `${network.stationCount} ${id === 'ter' ? 'gares' : 'stations'}`,
            network.lineCount === null || id === 'brt' ? null : `${network.lineCount} lignes`,
            network.vehicleCount === null ? null : `${network.vehicleCount.toLocaleString('fr-FR')} bus`,
            network.gieCount === null ? null : `${network.gieCount} GIE`,
          ].filter((value): value is string => value !== null)
          return (
            <article className={`network-reference-card reference-${id} mobility-${id}`} key={id}>
              <header className="network-reference-card-head">
                <span className={`network-reference-icon network-${id} mobility-tile mobility-${id}`}><Icon size={17} aria-hidden="true" /></span>
                <span className="network-reference-title">
                  <strong>
                    <MobilityBadge id={id}>{network.shortName}</MobilityBadge>
                    {network.label !== network.shortName ? <span className="network-reference-fullname"> {network.label}</span> : null}
                  </strong>
                  <small>{network.coverage}</small>
                </span>
              </header>
              <p className="network-reference-counts">{counts.join(' · ')}</p>
              <div className={`network-reference-frequency${network.frequencyStatus === 'UNKNOWN' ? ' is-unknown' : ''}`}>
                <strong>{network.source.verificationStatus !== 'VERIFIED_OFFICIAL'
                  ? 'Non vérifiée'
                  : network.frequencyStatus === 'OFFICIAL_REFERENCE' || network.frequencyStatus === 'SCHEDULED' ? network.frequencyLabel : 'Estimation'}</strong>
                {network.source.verificationStatus !== 'VERIFIED_OFFICIAL'
                  ? <span>Source officielle à vérifier</span>
                  : network.frequencyStatus === 'OFFICIAL_REFERENCE'
                    ? <span>Fréquence officielle de référence</span>
                    : network.frequencyStatus === 'SCHEDULED'
                      ? <span>Fréquence publiée par l’opérateur</span>
                      : <span>{estimatedFrequencyReference(id) ?? (estimatedWaitMinutes(id, now) === null ? 'Estimation' : `${estimatedWaitMinutes(id, now)} min d’attente moyenne`)}</span>}
              </div>
              <p className="network-reference-service">Service {network.serviceWindow}</p>
              {network.officialFrequencies.length > 1 && (
                <ul className="network-reference-periods">
                  {network.officialFrequencies.map((frequency, index) => (
                    <li key={`${frequency.serviceStart}-${frequency.serviceEnd}-${index}`}>{formatFrequencyPeriod(frequency)}</li>
                  ))}
                </ul>
              )}
            </article>
          )
        })}
        <article className="network-reference-card reference-maritime mobility-maritime">
          <header className="network-reference-card-head">
            <span className="network-reference-icon network-maritime mobility-tile mobility-maritime"><Anchor size={17} aria-hidden="true" /></span>
            <span className="network-reference-title">
              <strong><span className="maritime-mobility-badge">MARITIME</span> Mobilité maritime</strong>
              <small>Dakar · Gorée · Rufisque · Île de Ngor</small>
            </span>
          </header>
          <p className="network-reference-counts">4 lignes · 4 liaisons documentées</p>
          <div className="network-reference-frequency">
            <strong>Fréquences selon la ligne</strong>
            <span>F1 à F4 · horaires détaillés dans Explorer</span>
          </div>
          <p className="network-reference-service">Amplitude variable selon la liaison, le jour et les rotations publiées.</p>
        </article>
      </div>
    </section>
  )
}

/** Champ de recherche d'un point : toutes les mobilités et tous les arrêts
 *  déclarés de Dakar sont cherchables (gares TER/SETER, stations BRT/SunuBRT,
 *  arrêts publiés) ; un réseau sans arrêt publié s'explique au lieu de se
 *  transformer en point inventé. */
function candidateEndpointForPoint(point?: MapPoint): CandidateEndpointSelection | undefined {
  if (!point) return undefined
  const kind: CandidateEndpointSelection['kind'] = point.kind === 'map' ? 'map' : point.kind === 'stop' ? 'published' : point.stopId ? 'reference' : 'map'
  return { kind, ...(point.stopId ? { stopId: point.stopId } : {}), label: point.label, lat: point.lat, lng: point.lng }
}

function PointComboboxField({
  title,
  point,
  documentaryPoint,
  pointKey,
  isPicking,
  stopOptions, snapshotId,
  onPick,
  onClear,
  onPickOnMap,
}: {
  title: string
  point?: MapPoint
  documentaryPoint?: { kind: 'documentary'; stopId: string; label: string; detail: string }
  pointKey: RoutePointKey
  isPicking: boolean
  stopOptions: readonly StopOption[]
  snapshotId?: string
  onPick: (key: RoutePointKey, option: StopOption) => void
  onClear: (key: RoutePointKey) => void
  onPickOnMap: (key: RoutePointKey) => void
}) {
  return (
    <StopCombobox
      title={title}
      point={point ? { label: point.label, detail: pickedPointDetail(point) } : documentaryPoint ? { label: documentaryPoint.label, detail: `Réf. ${documentaryPoint.stopId.slice(0, 8)} · ${documentaryPoint.detail}` } : null}
      options={stopOptions} snapshotId={snapshotId}
      isPicking={isPicking}
      onPick={(option) => onPick(pointKey, option)}
      onClear={() => onClear(pointKey)}
      onPickOnMap={() => onPickOnMap(pointKey)}
    />
  )
}

function RoutePanel({
    searchOpen, onOpenSearch,
  routePoints,
  documentaryPoints,
  candidateOrigin,
  candidateDestination,
  documentaryGraphNotice,
  pickingPoint,
  routeAttempted,
  onSelectPoint,
  onSelectStop,
  stopOptions, snapshotId,
  onUseLocation,
  onSwap,
  onClearPoint,
  onSubmit,
  onToggleNetwork,
  journey,
  routeResultCounts,
  onCandidateBusPlan,
  candidateRequestKey,
  preferences,
  maxChanges, onMaxChanges, editionNotice, journeyPlan, shownPortion, onShowPortion, departureInput, onDepartureChange, selectedId, onSelectTrip, stepFreeOnly, onStepFreeChange, onChooseSection,
}: {
  searchOpen: boolean; onOpenSearch: () => void; onCloseSearch: () => void
  routeFavorites: RouteFavorite[]; routeHistory: RouteHistoryItem[]
  onPinFavorite: (key: RoutePointKey) => void
  onChooseFavorite: (point: MapPoint, key: RoutePointKey) => void
  onRemoveFavorite: (id: string) => void
  onChooseHistory: (item: RouteHistoryItem) => void
  historyEnabled: boolean
  routePoints: Partial<Record<RoutePointKey, MapPoint>>
  documentaryPoints: Partial<Record<RoutePointKey, { kind: 'documentary'; stopId: string; label: string; detail: string }>>
  candidateOrigin?: CandidateEndpointSelection
  candidateDestination?: CandidateEndpointSelection
  documentaryGraphNotice: string
  pickingPoint: RoutePointKey | null
  routeAttempted: boolean
  onSelectPoint: (key: RoutePointKey) => void
  onSelectStop: (key: RoutePointKey, option: StopOption) => void
  stopOptions: readonly StopOption[]
  snapshotId?: string
  onUseLocation: () => void
  onSwap: () => void
  onClearPoint: (key: RoutePointKey) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onToggleNetwork: (id: MobilityId) => void
  journey: JourneyState
  routeResultCounts: { verified: number; publishedDirect: number; candidates: number }
  onCandidateBusPlan: (plan: CandidateBusPlan | null, requestKey: string) => void
  candidateRequestKey: string
  preferences: Preferences
  onChooseSection: ChooseSection
  maxChanges: number
  onMaxChanges: (n: number) => void
  editionNotice: string
  journeyPlan: DakarOutcome | null
  shownPortion?: string
  onShowPortion: (id: string) => void
  departureInput: string
  onDepartureChange: (value: string) => void
  selectedId?: string
  onSelectTrip: (id: string) => void
  stepFreeOnly: boolean
  onStepFreeChange: (value: boolean) => void
}) {
  const controls = <>
    <label className="verified-departure">Date et heure de départ à Dakar
      <input type="datetime-local" required value={departureInput} onChange={e => onDepartureChange(e.target.value)} />
    </label>
    <label className="verified-departure">Correspondances autorisées
      <select value={maxChanges} onChange={e => onMaxChanges(Number(e.target.value))}>
        <option value={0}>Trajet direct uniquement</option>{[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n} au maximum</option>)}
      </select>
    </label>
    <label className="verified-departure"><input type="checkbox" checked={stepFreeOnly} onChange={e => onStepFreeChange(e.target.checked)} /> Uniquement les parcours sans marches vérifiés</label>
  </>
  return (
    <>
      {searchOpen && <div className="route-network-filter-block">
        <div className="route-network-filter-heading">
          <strong>Réseaux à utiliser</strong>
        </div>
        <div className="route-network-filters" role="group" aria-label="Réseaux à utiliser">
          {MOBILITY_IDS.map((id) => {
            const active = preferences.mobility.networks[id]
            const activeNetworkCount = MOBILITY_IDS.filter((networkId) => preferences.mobility.networks[networkId]).length
            return (
              <button
                key={id}
                type="button"
                className={`route-network-filter${active ? ' is-active' : ' is-inactive'}`}
                aria-pressed={active}
                aria-label={`${id === 'aftu_tata' ? 'AFTU' : id.toUpperCase()} ${active ? 'actif' : 'désactivé'}`}
                disabled={active && activeNetworkCount === 1}
                onClick={() => onToggleNetwork(id)}
              >
                <span className="route-coverage-item">
                  <MobilityBadge id={id} />
                  <span className={`route-coverage-bar mobility-${id}`} aria-hidden="true" />
                </span>
                <span className="route-network-filter-state">{active ? 'Actif' : 'Désactivé'}</span>
              </button>
            )
          })}
        </div>
      </div>}
      <section className={'panel route-panel ' + (searchOpen ? 'is-search-open' : 'is-search-collapsed')} aria-label="Planifier un itinéraire">
      {!searchOpen ? (
        <button type="button" className="route-search-launcher" onClick={onOpenSearch} aria-expanded="false">
          <span className="route-search-launcher-icon"><Search size={19} /></span>
          <span className="route-search-launcher-copy"><strong>Rechercher un itinéraire</strong><small>Départ et destination</small></span>
          <ArrowRight size={19} aria-hidden="true" />
        </button>
      ) : (
        <>
          <div className="panel-heading-row route-search-expanded-head">
            <div><span className="eyebrow">GUIDE DE TRAJET</span></div>
          </div>

          <form onSubmit={onSubmit}>
            {documentaryGraphNotice && <p className="verified-hint" role="status">{documentaryGraphNotice}</p>}
            <div className="route-fields-wrap">
              <div className="route-fields-card">
                <div className="route-origin-group">
                  <PointComboboxField
                    title="Départ" point={routePoints.origin} documentaryPoint={documentaryPoints.origin} pointKey="origin" isPicking={pickingPoint === 'origin'}
                    stopOptions={stopOptions} snapshotId={snapshotId} onPick={onSelectStop}
                    onClear={() => onClearPoint('origin')} onPickOnMap={onSelectPoint}
                  />
                  <button type="button" className="use-location-action" aria-label="Utiliser ma position comme départ" onClick={onUseLocation}>
                    <LocateFixed size={15} /> Ma position
                  </button>
                </div>
                <button type="button" className="swap-route" aria-label="Inverser départ et destination" title="Inverser départ et destination" onClick={onSwap}>
                  <ArrowDownUp size={16} />
                </button>
                <div className="route-destination-group">
                  <PointComboboxField
                    title="Destination" point={routePoints.destination} documentaryPoint={documentaryPoints.destination} pointKey="destination" isPicking={pickingPoint === 'destination'}
                    stopOptions={stopOptions} snapshotId={snapshotId} onPick={onSelectStop}
                    onClear={() => onClearPoint('destination')} onPickOnMap={onSelectPoint}
                  />
                </div>
              </div>
            </div>

            {controls}
            <button className="primary-action route-submit" type="submit" aria-label="Rechercher mon itinéraire" disabled={!(routePoints.origin || documentaryPoints.origin) || !(routePoints.destination || documentaryPoints.destination)}>
              <Search size={18} /><span>Rechercher un itinéraire</span><ArrowRight size={19} />
            </button>
          </form>

          {(journeyPlan || routeAttempted) ? (
            <section className="route-results" aria-label="Résultats de la recherche d’itinéraire" data-testid="route-results"
              data-verified-results={routeResultCounts.verified}
              data-published-direct-results={routeResultCounts.publishedDirect}
              data-candidate-results={routeResultCounts.candidates}>
              {(routeResultCounts.verified > 0 || routeResultCounts.publishedDirect > 0 || routeResultCounts.candidates > 0) && (
                <p className="verified-hint" aria-live="polite">
                  {routeResultCounts.verified} itinéraires vérifiés · {routeResultCounts.publishedDirect} courses directes publiées · {routeResultCounts.candidates} parcours candidats à vérifier.
                </p>
              )}
              {editionNotice && <p className="verified-hint" role="status">{editionNotice}</p>}
              {journeyPlan && <VerifiedJourneys result={journeyPlan} shownPortion={shownPortion} onShowPortion={onShowPortion} selectedId={selectedId} onSelect={onSelectTrip} onChooseSection={onChooseSection} preferences={preferences} />}
              {routeAttempted ? (
                stepFreeOnly ? <p className="verified-hint">Les horaires directs sans preuve d’accessibilité ne sont pas proposés avec le filtre sans marches.</p>
                  : (
                    <>
                      {routePoints.origin && routePoints.destination && !documentaryPoints.origin && !documentaryPoints.destination
                        ? <RouteOutcome journey={journey} />
                        : <p className="verified-hint">Arrêts documentaires sélectionnés : aucun calcul géographique ni horaire direct n’est déduit. Seules les propositions bus du graphe documentaire sont recherchées.</p>}
                      {(preferences.mobility.networks.ddd || preferences.mobility.networks.aftu_tata) ? (
                        <Suspense fallback={<p className="verified-hint" role="status">Préparation du calcul bus candidat…</p>}>
                          <CandidateBusPlannerPanel
                            onPlan={onCandidateBusPlan}
                            requestKey={candidateRequestKey}
                            origin={candidateOrigin}
                            destination={candidateDestination}
                            maxChanges={maxChanges}
                            networkCodes={[
                              ...(preferences.mobility.networks.ddd ? ['ddd'] : []),
                              ...(preferences.mobility.networks.aftu_tata ? ['aftu', 'tata'] : []),
                              ...(preferences.mobility.networks.ter ? ['ter'] : []),
                              ...(preferences.mobility.networks.brt ? ['brt'] : []),
                            ]}
                            enabled
                          />
                        </Suspense>
                      ) : null}
                    </>
                  )
              ) : null}
            </section>
          ) : (
            <>
              {editionNotice && <p className="verified-hint" role="status">{editionNotice}</p>}
              <div className="route-truth-card"><div className="route-truth-icon"><ShieldCheck size={17} /></div>
                <div><strong>Choisissez un départ et une arrivée.</strong></div>
              </div>
            </>
          )}
        </>
      )}
      </section>
    </>
  )
}


function RouteOutcome({ journey }: {
  journey: JourneyState
}) {
  const now = usePassageClock(journey.status === 'ready' && journey.search?.results.some(r => r.departureStatus === 'SCHEDULED') === true)
  if (journey.status === 'loading') {
    return (
      <div className="route-unavailable" role="status" aria-live="polite">
        <div className="unavailable-icon"><Search size={18} /></div>
        <div>
          <strong>Recherche des courses directes déclarées…</strong>
          <p>Arrêts publiés et horaires théoriques du snapshot actif uniquement.</p>
        </div>
      </div>
    )
  }

  if (journey.snapshotNotice) return <p className="journey-footnote" role="status">{journey.snapshotNotice}</p>

  if (journey.status === 'error') {
    return (
      <div className="route-unavailable" role="status" aria-live="polite">
        <div className="unavailable-icon"><AlertTriangle size={18} /></div>
        <div>
          <strong>Horaires du snapshot indisponibles</strong>
          <p>{journey.error}</p>
          <p className="route-unavailable-note">Aucune course publiée n’est déduite de cette erreur. Le calcul local est indépendant.</p>
        </div>
      </div>
    )
  }

  const search = journey.search
  if (journey.status !== 'ready' || !search) {
    return (
      <div className="route-unavailable" role="status" aria-live="polite">
        <div className="unavailable-icon"><Search size={18} /></div>
        <div>
          <strong>Recherche des courses directes déclarées…</strong>
          <p>Arrêts publiés et horaires théoriques du snapshot actif uniquement.</p>
        </div>
      </div>
    )
  }

  const laterDay = search.results.length > 0 && search.results[0].date !== search.localDay

  if (search.results.length === 0) {
    return (
      <div className="route-unavailable" role="status" aria-live="polite">
        <div className="unavailable-icon"><AlertTriangle size={18} /></div>
        <div>
          <strong>Aucune course directe déclarée</strong>
          <p>{search.message ?? 'Le moteur ne propose que des courses directes déclarées ; aucun trajet indirect n’est proposé.'}</p>
          {search.nextServiceDate && (
            <p className="route-next-service">
              Prochaine date déclarée avec une course directe : <strong>{formatJourneyDate(search.nextServiceDate)}</strong>.
            </p>
          )}
          {search.limitations && <p className="route-unavailable-note">{search.limitations}</p>}
        </div>
      </div>
    )
  }

  return (
    <section className="journey-results" aria-label="Courses directes proposées">
      <div className="journey-results-head">
        <span className="eyebrow">HORAIRES THÉORIQUES DÉCLARÉS</span>
        <div className="journey-count-chip">
          {search.results.length} course{search.results.length > 1 ? 's' : ''} directe{search.results.length > 1 ? 's' : ''}
          {laterDay ? ` du ${formatJourneyDate(search.results[0].date)}` : ''}
        </div>
      </div>

      <p className="journey-footnote">Horaires du flux publié, présentés à part : ils ne valident ni le tracé, ni l’accès à pied aux arrêts.</p>
      {laterDay && (
        <p className="journey-later-day" role="status">
          Aucune course directe restante pour le jour demandé : première course déclarée le{' '}
          {formatJourneyDate(search.results[0].date)}.
        </p>
      )}

      <ul className="journey-list">
        {publishedDirectRouteResults(search).map(({ journey: item, id }) => (
          <JourneyCard key={id} journey={item} localDay={search.localDay} now={now} />
        ))}
      </ul>

    </section>
  )
}

function JourneyCard({ journey, localDay, now }: { journey: Journey; localDay: string; now: number }) {
  const departureWalk = walkSummary(journey.departure)
  const arrivalWalk = walkSummary(journey.arrival)
  const countdownMinutes = journey.departureStatus === 'SCHEDULED' && journey.nextDepartureAt
    ? getRemainingMinutes(journey.nextDepartureAt, now)
    : null
  const scheduledDepartureExpired = journey.departureStatus === 'SCHEDULED' && journey.nextDepartureAt !== null && countdownMinutes === null
  const mobility = mobilityFromLabel(`${journey.routeShortName ?? ''} ${journey.routeLongName ?? ''} ${journey.routeId}`)
  return (
    <li className={`journey-card${mobility ? ` mobility-${mobility}` : ''}`}>
      <div className="journey-card-head">
        <span className={`journey-route-badge${mobility ? ` mobility-badge mobility-${mobility}` : ''}`}>{journeyRouteLabel(journey)}</span>
        <span className="journey-mode">{describeRouteType(journey.routeType)}</span>
        {journey.routeLongName && <span className="journey-route-name">{journey.routeLongName}</span>}
        {countdownMinutes !== null && journey.nextDepartureAt && (
          <span className="journey-countdown" role="timer" aria-live="off">
            Départ programmé · {formatPassageCountdown(countdownMinutes)}
          </span>
        )}
        {scheduledDepartureExpired && (
          <span className="journey-expired-note" role="status">Départ passé · relancez la recherche pour consulter une autre course déclarée.</span>
        )}
      </div>

      {/* Récapitulatif : durée, correspondances et ligne empruntée, en une ligne. */}
      <div className="journey-card-metrics">
        <span className="journey-metric"><Clock3 size={13} aria-hidden="true" /><strong>≈ {journey.durationMin} min</strong></span>
        <span className="strip-divider" />
        {/* Le moteur ne renvoie que des courses directes déclarées : « sans
            correspondance » est une propriété du service, pas une estimation. */}
        <span className="journey-metric"><strong>Sans correspondance</strong><small>course directe</small></span>
        <span className="strip-divider" />
        <span className="journey-metric"><strong>{journeyRouteLabel(journey)}</strong><small>ligne empruntée</small></span>
      </div>

      <div className="journey-timeline">
        <div className="journey-point">
          <span className="journey-clock">{declaredClockLabel(journey.departure.declaredTime)}</span>
          <strong>{journey.departure.stopName ?? journey.departure.stopId}</strong>
          <small>{departureWalk ? <><Footprints size={12} /> {departureWalk}</> : 'Point de montée déclaré'}</small>
        </div>
        <div className="journey-duration">
          <span>{journey.durationMin} min</span>
          <ArrowRight size={14} />
        </div>
        <div className="journey-point journey-point-arrival">
          <span className="journey-clock">{declaredClockLabel(journey.arrival.declaredTime)}</span>
          <strong>{journey.arrival.stopName ?? journey.arrival.stopId}</strong>
          <small>{arrivalWalk ? <><Footprints size={12} /> {arrivalWalk}</> : 'Point de descente déclaré'}</small>
        </div>
      </div>

      {journey.date !== localDay && (
        <p className="journey-date-note">Course du {formatJourneyDate(journey.date)} — après le jour demandé.</p>
      )}
      <p className="journey-note">{journey.note}</p>
    </li>
  )
}

function StopCard({
  stop,
  onClose,
  onUseAsOrigin,
  onUseAsDestination,
}: {
  stop: PublishedStopDetail
  onClose: () => void
  onUseAsOrigin: () => void
  onUseAsDestination: () => void
}) {
  const scheduled = stop.scheduledWindow
  return (
    <section className="stop-card" aria-label={`Arrêt ${stop.stopName}`}>
      <div className="stop-card-head">
        <span className="stop-card-icon"><MapPin size={16} /></span>
        <div>
          <strong>{stop.stopName}</strong>
          <span>
            {stop.stopId}
            {stop.parentStationName ? ` · rattaché à ${stop.parentStationName}` : ''}
            {stop.lat !== null && stop.lon !== null ? ` · ${stop.lat.toFixed(4)}, ${stop.lon.toFixed(4)}` : ' · sans coordonnées déclarées'}
          </span>
        </div>
        <button type="button" aria-label="Fermer la fiche d’arrêt" onClick={onClose}><X size={15} /></button>
      </div>

      {stop.routes.length > 0 ? (
        <ul className="stop-card-routes">
          {stop.routes.map((route) => {
            const mobility = mobilityFromLabel(`${route.shortName ?? ''} ${route.longName ?? ''} ${route.routeId}`)
            return (
            <li key={route.routeId} className={mobility ? `mobility-${mobility}` : undefined}>
              <span className={`stop-route-badge${mobility ? ` mobility-tile mobility-${mobility}` : ''}`}><BusFront size={13} /></span>
              <span>{routeDisplayName(route)}</span>
              <small>{describeRouteType(route.routeType)}{route.tripCount !== null ? ` · ${route.tripCount} courses` : ''}</small>
            </li>
            )
          })}
        </ul>
      ) : (
        <p className="stop-card-note">Aucune ligne ne dessert cet arrêt dans le snapshot publié.</p>
      )}

      {scheduled && (scheduled.firstDeclaredDeparture || scheduled.lastDeclaredDeparture) && (
        <p className="stop-card-note">
          Heures théoriques déclarées : {scheduled.firstDeclaredDeparture ?? '—'} → {scheduled.lastDeclaredDeparture ?? '—'}. {scheduled.note}
        </p>
      )}

      <div className="stop-card-actions">
        <button type="button" onClick={onUseAsOrigin} disabled={stop.lat === null}><RouteIcon size={14} /> Partir d’ici</button>
        <button type="button" onClick={onUseAsDestination} disabled={stop.lat === null}><ArrowRight size={14} /> Aller ici</button>
      </div>
    </section>
  )
}

/** Résultats de la recherche lancée depuis le guide Explorer : l’index couvre
 *  les arrêts disponibles (snapshot publié + réseau de référence TER/BRT),
 *  puis présente les réponses vérifiées dans l’onglet Trajet. */
function UniversalSearchCard({
  query,
  answer,
  search,
  onRetry,
  onClear,
  onSelectPublishedStop,
  onSelectReferenceStop,
  dataAvailable,
}: {
  query: string
  answer: { question: string; answer: string } | null
  search: StopSearchState
  onRetry: () => void
  onClear: () => void
  onSelectPublishedStop: (stop: PublishedStop) => void
  onSelectReferenceStop: (stop: CorridorStop) => void
  dataAvailable: boolean
}) {
  const referenceMatches = searchCorridorStops(query).slice(0, 8)
  const publishedCount = search.status === 'ready' ? search.stops.length : 0
  return (
    <section className="panel universal-search-card" aria-label="Résultats de recherche">
      <div className="universal-query-row">
        <span>Résultats pour « {query.trim()} »</span>
        <button type="button" className="icon-button" aria-label="Effacer la recherche" onClick={onClear}><X size={16} /></button>
      </div>

      {query.trim() && (
        <>
          {answer && (
            <div className="assistant-answer">
              <div className="assistant-answer-head"><Bot size={15} /><strong>Assistant mobilité</strong></div>
              <div className="assistant-reply-text"><MobilityText text={publicPassengerText(answer.answer)} /></div>
            </div>
          )}

          <div className="source-list-heading">
            <span>ARRÊTS PUBLIÉS CORRESPONDANTS</span>
            <span className="source-count">
              {search.status === 'ready' ? `${publishedCount} résultat${publishedCount > 1 ? 's' : ''}` : search.status === 'loading' ? 'recherche…' : dataAvailable ? 'indisponible' : 'aucune publication'}
            </span>
          </div>
          {search.status === 'error' && (
            <div className="published-inline-error">
              <AlertTriangle size={14} />
              <span>{search.error}</span>
              <button type="button" onClick={onRetry}>Réessayer</button>
            </div>
          )}
          {search.status === 'ready' && publishedCount === 0 && (
            <p className="stop-card-note">Aucun arrêt publié ne porte ce nom.</p>
          )}
          {search.status === 'ready' && publishedCount > 0 && (
            <ul className="published-stop-list">
              {search.stops.map((stop) => (
                <li key={stop.stopId}>
                  <button type="button" className="published-stop-row" onClick={() => onSelectPublishedStop(stop)}>
                    <span className="stop-row-icon"><MapPin size={15} /></span>
                    <span className="stop-row-copy">
                      <strong>{stop.stopName}</strong>
                      <small>{stop.stopId}{stop.parentStation ? ` · parent ${stop.parentStation}` : ''} · arrêt publié</small>
                    </span>
                    <ArrowRight size={14} />
                  </button>
                </li>
              ))}
            </ul>
          )}

          {referenceMatches.length > 0 && (
            <>
              <div className="source-list-heading">
                <span>RÉSEAU DE RÉFÉRENCE TER/BRT</span>
                <span className="source-count">{referenceMatches.length} correspondance{referenceMatches.length > 1 ? 's' : ''}</span>
              </div>
              <ul className="reference-stop-list">
                {referenceMatches.map((stop) => {
                  const networkId = mobilityFromStopId(stop.id)
                  return (
                    <li key={stop.id}>
                      <button type="button" className={`published-stop-row${networkId ? ` mobility-${networkId}` : ''}`} onClick={() => onSelectReferenceStop(stop)}>
                        <ReferenceStopMark stopId={stop.id} />
                        <span className="stop-row-copy">
                          <strong>{stop.name}</strong>
                          <small>
                            {networkId && <MobilityBadge id={networkId} />}
                            {' · '}{linesServingStop(stop.id).map((line) => line.shortName).join(', ')} · référence
                          </small>
                        </span>
                        <ArrowRight size={14} />
                      </button>
                    </li>
                  )
                })}
              </ul>
            </>
          )}
        </>
      )}
    </section>
  )
}

/** Catalogue technique de l’accordéon « État des données » : lignes publiées,
 *  réseau de référence TER/BRT et sources à relier. */
function DataCatalogSection({
  filter,
  sources,
  onFilterChange,
  onToggleLayer,
  layerState,
  dataAvailable,
  lines,
  onFocusReferenceStop,
}: {
  filter: NetworkId | 'all'
  sources: readonly NetworkSource[]
  onFilterChange: (filter: NetworkId | 'all') => void
  onToggleLayer: (id: NetworkId) => void
  layerState: Record<NetworkId, boolean>
  dataAvailable: boolean
  lines: LinesState
  onFocusReferenceStop: (stop: CorridorStop) => void
}) {
  const filters: { id: NetworkId | 'all'; label: string }[] = [
    { id: 'all', label: 'Tout' },
    { id: 'ter', label: 'TER' },
    { id: 'brt', label: 'BRT' },
    { id: 'ddd', label: 'DDD' },
    { id: 'aftu_tata', label: 'AFTU' }
  ]
  const referenceStops = filter === 'ter' ? TER_STOPS : filter === 'brt' ? BRT_STOPS : [...TER_STOPS, ...BRT_STOPS]

  return (
    <section className="panel explore-panel" aria-label="Réseaux et données publiées">
      <div className="panel-heading-row">
        <div>
          <span className="eyebrow">RÉSEAU DE DAKAR</span>
          <h2>Réseaux et données.</h2>
          <p>Les données affichées proviennent du snapshot publié ou du réseau de référence, jamais d’un catalogue inventé.</p>
        </div>
        <span className="explore-icon"><Compass size={19} /></span>
      </div>

      <div className="source-list-heading">
        <span>MOBILITÉS SUIVIES</span>
        <span className="source-count">{Object.values(layerState ?? {}).filter(Boolean).length} couches actives</span>
      </div>
      <div className="layer-options settings-layer-options">
        {NETWORK_SOURCES.map((network) => (
          <label className={`layer-option${isMobilityId(network.id) ? ` mobility-${network.id}` : ''}`} key={network.id}>
            <input type="checkbox" checked={Boolean(layerState?.[network.id])} onChange={() => onToggleLayer(network.id)} />
            <span className={`layer-icon layer-icon-${network.id}${isMobilityId(network.id) ? ` mobility-tile mobility-${network.id}` : ''}`}><NetworkIcon id={network.id} size={16} /></span>
            <span className="layer-label">{network.label}</span>
            <span className="layer-empty">
              {network.id === 'ter' ? `${TER_STOPS.length} gares · référence`
                : network.id === 'brt' ? `${BRT_STOPS.length} stations · référence`
                : network.referenceData?.lineCount ? `${network.referenceData.lineCount} lignes · horaires inconnus`
                : 'sans données de référence'}
            </span>
          </label>
        ))}
      </div>

      {dataAvailable && (
        <div className="published-lines-block">
          <div className="source-list-heading">
            <span>LIGNES PUBLIÉES</span>
            <span className="source-count">
              {lines.status === 'ready' ? `${lines.routes.length} ligne${lines.routes.length > 1 ? 's' : ''}` : lines.status === 'loading' ? 'lecture…' : 'indisponible'}
            </span>
          </div>
          {lines.status === 'error' && <div className="published-inline-error"><AlertTriangle size={14} /><span>{lines.error}</span></div>}
          {lines.status === 'ready' && lines.routes.length === 0 && (
            <p className="stop-card-note">Le snapshot publié ne déclare aucune ligne.</p>
          )}
          {lines.status === 'ready' && lines.routes.length > 0 && (
            <ul className="published-route-list">
              {lines.routes.map((route) => {
                const mobility = mobilityFromLabel(`${route.shortName ?? ''} ${route.longName ?? ''} ${route.routeId}`)
                return (
                <li key={route.routeId} className={mobility ? `mobility-${mobility}` : undefined}>
                  <span className={`route-list-badge${mobility ? ` mobility-tile mobility-${mobility}` : ''}`}><BusFront size={14} /></span>
                  <span className="route-list-copy">
                    <strong>{routeDisplayName(route)}</strong>
                    <small>
                      {describeRouteType(route.routeType)}
                      {route.tripCount !== null ? ` · ${route.tripCount} courses déclarées` : ' · nombre de courses inconnu'}
                    </small>
                  </span>
                </li>
                )
              })}
            </ul>
          )}
        </div>
      )}

      {!dataAvailable && (
        <div className="nearby-empty">
          <span className="nearby-empty-icon"><Database size={18} /></span>
          <div>
            <strong>Aucune donnée publiée à explorer</strong>
            <span>Les arrêts et lignes publiés apparaîtront ici dès qu’un snapshot vérifié sera publié via <code>npm run publish:gtfs</code>. En attendant, le réseau de référence ci-dessous reste consultable.</span>
          </div>
        </div>
      )}

      {(filter === 'all' || filter === 'ter' || filter === 'brt') && (
        <div className="reference-network-block">
          <div className="source-list-heading">
            <span>RÉSEAU DE RÉFÉRENCE {filter === 'all' ? '· TER + BRT' : `· ${filter.toUpperCase()}`}</span>
            <span className="source-count">{referenceStops.length} arrêts</span>
          </div>
          <ul className="reference-stop-list">
            {referenceStops.map((stop) => {
              const serving = linesServingStop(stop.id)
              const networkId = mobilityFromStopId(stop.id)
              return (
                <li key={stop.id}>
                  <button type="button" className={`published-stop-row${networkId ? ` mobility-${networkId}` : ''}`} onClick={() => onFocusReferenceStop(stop)}>
                    <ReferenceStopMark stopId={stop.id} />
                    <span className="stop-row-copy">
                      <strong>{stop.name}</strong>
                      <small>
                        {networkId && <MobilityBadge id={networkId} />}
                        {serving.length > 0 ? ` · ${serving.map((line) => line.shortName).join(', ')}` : ''}
                        {stop.note ? ` · ${stop.note}` : ''} · référence
                      </small>
                    </span>
                    <ArrowRight size={14} />
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      <div className="filter-scroll" role="group" aria-label="Filtrer les réseaux">
        {filters.map((item) => (
          <button key={item.id} type="button" className={`filter-chip${isMobilityId(item.id) ? ` mobility-${item.id}` : ''}${filter === item.id ? ' selected' : ''}`} onClick={() => onFilterChange(item.id)}>{item.label}</button>
        ))}
      </div>

      <div className="source-list-heading"><span>RÉSEAUX</span><span className="source-count">{sources.length} suivis</span></div>
      <div className="network-source-list">
        {sources.map((network) => {
          const Icon = NETWORK_ICONS[network.id]
          return (
            <article className={`network-source-card${isMobilityId(network.id) ? ` mobility-${network.id}` : ''}`} key={network.id}>
              <span className={`network-source-icon network-${network.id}${isMobilityId(network.id) ? ` mobility-tile mobility-${network.id}` : ''}`}><Icon size={18} strokeWidth={1.85} /></span>
              <div className="network-source-copy">
                <strong>
                  {isMobilityId(network.id) ? <MobilityBadge id={network.id}>{network.referenceData?.shortName ?? network.label}</MobilityBadge> : network.label}
                  {isMobilityId(network.id) && network.label !== (network.referenceData?.shortName ?? network.label)
                    ? <span className="network-source-fullname"> {network.label}</span>
                    : null}
                </strong>
                <span>{network.description}</span>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
function AlertsPanel({
  view,
  onViewChange,
  streetReports,
  communitySharing,
  now,
  location,
  gpsState,
  gpsMessage,
  rankedAlerts,
  aiSummaryFr,
  aiSummaryWo,
  trafficContext,
  onLocate,
  onSubmitStreetReport,
  onRemoveStreetReport,
}: {
  view: 'official' | 'street'
  onViewChange: (view: 'official' | 'street') => void
  streetReports: readonly StreetReport[]
  communitySharing: boolean
  now: number
  location: { lat: number; lng: number } | null
  gpsState: GpsState
  gpsMessage: string | null
  rankedAlerts: readonly RankedAlert[]
  aiSummaryFr: string
  aiSummaryWo: string
  trafficContext: TrafficSummaryContext
  onLocate: () => void
  onSubmitStreetReport: (draft: StreetReportDraft) => string | null
  onRemoveStreetReport: (id: string) => void
}) {
  const hasGps = gpsState === 'ready' && location !== null
  const communityAlerts: RankedAlert[] = relevantStreetReports(rankStreetReports(streetReports, location, now), location)
    .map(({ report, distanceM, nearby, priority }) => ({ alert: communityDisplayAlert(report), nearestStop: null, distanceM, nearby, priority: priority + 20 }))
  const displayAlerts = [...rankedAlerts, ...communityAlerts].sort((a, b) => a.priority - b.priority || (a.distanceM ?? Infinity) - (b.distanceM ?? Infinity))
  const nearbyCount = displayAlerts.filter((r) => r.nearby).length
  const emptyState = trafficEmptyState(trafficContext, location, now)
  return (
    <section className="panel alerts-panel" aria-label="Alertes de service">
      <div className="panel-heading-row">
        <div>
          <span className="eyebrow"><svg className="realtime-arcs" viewBox="0 0 20 12" aria-hidden="true" focusable="false"><path d="M2 10C6 5.5 14 5.5 18 10" /><path d="M6 10C8 8 12 8 14 10" /></svg>INFORMATION VOYAGEUR · GPS &amp; TEMPS RÉEL</span>
          <h2>Alertes</h2>
          <p>{hasGps ? `${nearbyCount} alerte(s) dans un rayon de ${formatDistanceMeters(ALERT_PROXIMITY_RADIUS_M)} autour de vous.` : 'Activez la localisation pour voir les perturbations autour de vous.'}</p>
        </div>
        <span className="alert-heading-icon"><Bell size={20} /></span>
      </div>

      {/* Bandeau GPS : activation de la géolocalisation en direct. */}
      <div className={`alerts-gps-banner${hasGps ? ' is-ready' : gpsState === 'denied' ? ' is-denied' : ''}`}>
        {hasGps ? (
          <>
            <LocateFixed size={15} />
            <span>Position localisée · arrêt{nearbyCount > 1 ? 's' : ''} à proximité détecté{nearbyCount > 1 ? 's' : ''}.</span>
          </>
        ) : gpsState === 'denied' ? (
          <>
            <CircleAlert size={15} />
            <span>Localisation refusée. Activez-la dans votre navigateur.</span>
          </>
        ) : (
          <>
            <LocateFixed size={15} />
            <span>{gpsState === 'loading' ? 'Localisation en cours…' : gpsMessage ?? 'Activez le GPS pour détecter les arrêts autour de vous.'}</span>
            {gpsState !== 'loading' && (
              <button type="button" className="alerts-gps-action" onClick={onLocate}>
                <LocateFixed size={13} /> Me localiser
              </button>
            )}
          </>
        )}
      </div>

      {/* Synthèse IA (français + wolof) des signaux bruts : perturbations,
          arrêts recommandés, retards estimés. */}
      <div className="alerts-ai-summary" aria-label="Synthèse IA des perturbations">
        <div className="alerts-ai-header">
          <span className="alerts-ai-badge"><Bot size={12} /> Assistant IA</span>
        </div>
        <p className="alerts-ai-text"><MobilityText text={aiSummaryFr} /></p>
        <p className="alerts-ai-text alerts-ai-wolof" lang="wo"><MobilityText text={aiSummaryWo} /></p>
      </div>

      {/* Switch entre vue des alertes confirmées (officielles + trafic)
          et « Direct rue » (signalements communautaires). */}
      <div className="alerts-switch" role="group" aria-label="Choisir la vue des alertes">
        <button
          type="button"
          className={`alerts-switch-button${view === 'official' ? ' selected' : ''}`}
          aria-pressed={view === 'official'}
          onClick={() => onViewChange('official')}
        >
          <Bell size={14} /> Autour de moi
          {displayAlerts.length > 0 && <span className="alerts-switch-count">{displayAlerts.length}</span>}
        </button>
        <button
          type="button"
          className={`alerts-switch-button${view === 'street' ? ' selected' : ''}`}
          aria-pressed={view === 'street'}
          onClick={() => onViewChange('street')}
        >
          <Megaphone size={14} /> Direct rue
          {streetReports.length > 0 && <span className="alerts-switch-count">{streetReports.length}</span>}
        </button>
      </div>

      {view === 'street' ? (
        <StreetReportPanel
          reports={streetReports}
          now={now}
          location={location}
          onLocate={onLocate}
          onSubmit={onSubmitStreetReport}
          onRemove={onRemoveStreetReport}
          sharingAvailable={communitySharing}
        />
      ) : (
        <>
          {displayAlerts.length === 0 ? (
            <div className="alerts-unavailable-card">
              <div className="alerts-status-icon"><CircleAlert size={22} /></div>
              <span className="eyebrow">{emptyState.eyebrow}</span>
              <h3>{emptyState.title}</h3>
              <p>{emptyState.detail}{trafficContext.checkedAt ? ` Dernière vérification : ${trafficCheckedAtLabel(trafficContext.checkedAt)}.` : ''} Actualisation automatique toutes les heures.</p>
            </div>
          ) : (
            <ul className="alerts-list" aria-label="Liste des alertes classées par proximité">
              {displayAlerts.map(({ alert, nearestStop, distanceM, nearby }) => (
                <li
                  key={alert.id}
                  className={`alert-card severity-${alert.severity}${nearby ? ' is-nearby' : ''}`}
                >
                  <div className="alert-card-top">
                    <span className={`alert-severity-dot severity-${alert.severity}`} aria-hidden="true" />
                    <strong className="alert-card-title">{alert.headlineFr}</strong>
                    {nearby && <span className="alert-nearby-chip">À proximité</span>}
                  </div>
                  <p className="alert-card-summary">{alert.summaryFr}</p>
                  {alert.recommendationFr && (
                    <p className="alert-card-reco"><strong>Conseil :</strong> {alert.recommendationFr}</p>
                  )}
                  <div className="alert-card-meta">
                    {alert.delayMinutes !== null && (
                      <span className="alert-delay-tag">~{alert.delayMinutes} min de retard</span>
                    )}
                    {nearestStop && distanceM !== null && (
                      <span className="alert-proximity-tag">
                        {proximityLabel(nearestStop, distanceM)}
                      </span>
                    )}
                  </div>
                  {alert.affectedLines.length > 0 && (
                    <div className="alert-affected-lines">
                      {alert.affectedLines.map((line) => {
                        const mobility = mobilityFromLabel(line)
                        return <span key={line} className={`alert-line-chip${mobility ? ` mobility-badge mobility-${mobility}` : ''}`}>{line}</span>
                      })}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}

        </>
      )}
    </section>
  )
}

/** Section technique de Paramètres : la console locale n’est chargée qu’à
 *  l’ouverture explicite, et le rôle de chaque onglet reste inchangé. */
function LocalConsoleSection({
  open,
  onToggle,
  state,
  onReload,
}: {
  open: boolean
  onToggle: () => void
  state: GovernanceState
  onReload: () => void
}) {
  return (
    <section className="panel settings-technical" aria-label="Console d’administration locale">
      <button type="button" className="technical-toggle" aria-expanded={open} onClick={onToggle}>
        <span className="technical-icon"><Lock size={16} /></span>
        <span className="technical-copy">
          <strong>Console d’administration locale</strong>
          <small>Staging, revue et publication GTFS · technique, hors ligne par défaut</small>
        </span>
        <ChevronDown size={16} className={open ? 'rotate-icon' : ''} />
      </button>
      {open && <GovernancePanel state={state} onReload={onReload} />}
    </section>
  )
}

/** Aide : mode d’emploi de l’application, pilier par pilier. */
function SettingsHelpSection() {
  const steps: { id: TabId; label: string; text: string }[] = [
    {
      id: 'explore',
      label: 'Explorer',
      text: 'Recherchez « On va où ? », touchez « Mobilités à proximité » pour les arrêts autour de vous, ou la carte. Enregistrez vos destinations en bas.'
    },
    {
      id: 'route',
      label: 'Trajet',
      text: 'Choisissez un départ, puis une destination.'
    },
    {
      id: 'alerts',
      label: 'Alertes',
      text: 'Activez le GPS pour voir les perturbations confirmées autour de vous. L’IA résume les flux officiels et routiers vérifiés, actualisés toutes les heures. Sans vérification complète, le trafic fluide n’est pas confirmé ; Direct rue contribue comme témoignage non vérifié.'
    },
    {
      id: 'settings',
      label: 'Paramètres',
      text: 'Retrouvez les réseaux et les informations de l’application.'
    },
  ]
  return (
    <section className="panel settings-panel" aria-label="Mode d’emploi">
      <div className="panel-heading-row">
        <div>
          <span className="eyebrow">MODE D’EMPLOI</span>
          <h2>Votre guide</h2>
          <p>Les étapes essentielles pour vous déplacer à Dakar.</p>
        </div>
        <span className="explore-icon"><BookOpen size={19} /></span>
      </div>
      <ol className="settings-help-list">
        {steps.map((step) => (
          <li key={step.id}>
            <span className="settings-help-number">{NAV_ITEMS.findIndex((item) => item.id === step.id) + 1}</span>
            <div>
              <strong>{step.label}</strong>
              <span>{step.text}</span>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

function SettingsDisclosure({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="settings-disclosure">
      <summary>
        <span>{title}</span>
        <ChevronDown size={18} aria-hidden="true" />
      </summary>
      <div className="settings-disclosure-content">{children}</div>
    </details>
  )
}

/** Conditions générales d’utilisation, en français clair. */
function LegalSection() {
  const clauses: { title: string; text: string }[] = [
    {
      title: 'Objet',
      text: 'Dakar Bus est une application d’information sur les mobilités de la région de Dakar. Elle présente les réseaux, les trajets et les horaires disponibles.',
    },
    {
      title: 'Nature des données',
      text: 'Aucune donnée temps réel (position de véhicule, retard constaté) n’est fournie. Les horaires affichés sont des horaires théoriques déclarés ou des fréquences officielles de référence : une fréquence n’est pas un prochain passage et ne constitue pas un engagement de l’exploitant.',
    },
    {
      title: 'Géolocalisation et données personnelles',
      text: 'La position est demandée avec votre accord, utilisée uniquement dans l’appareil pour afficher les environs et n’est jamais transmise à un tiers. L’application ne conserve aucun compte, aucune trace de déplacement et aucun identifiant publicitaire.',
    },
    {
      title: 'Limites et responsabilité',
      text: 'Les informations sont fournies en l’état, sans garantie d’exactitude ni de disponibilité. L’usager doit tenir compte des éventuelles évolutions du service avant un déplacement.',
    },
    {
      title: 'Gouvernance des données',
      text: 'Aucune donnée n’entre dans l’application sans staging, revue traçable et publication authentifiée ; une publication reste un acte humain. L’application ne publie rien d’elle-même.',
    },
  ]
  return (
    <section className="panel settings-panel" aria-label="Conditions générales d’utilisation">
      <div className="panel-heading-row">
        <div>
          <span className="eyebrow">CGU</span>
          <h2>Conditions d’utilisation.</h2>
          <p>Ce que l’application fait, ce qu’elle ne fait pas, et les droits associés.</p>
        </div>
        <span className="explore-icon"><ScrollText size={19} /></span>
      </div>
      <dl className="legal-list">
        {clauses.map((clause) => (
          <div key={clause.title}>
            <dt>{clause.title}</dt>
            <dd>{clause.text}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

/** Historique des mises à jour, daté et vérifiable dans l’historique Git. */
function ChangelogSection() {
  const releases: { date: string; title: string; items: string[] }[] = [
    {
      date: '2026-12-13',
      title: 'Grille BRT B1 précisée et passages par station protégés',
      items: [
        'BRT B1 : 21 stations annoncées entre la Préfecture de Guédiawaye et Papa Gueye Fall, avec un service quotidien de 06:00 à 21:00. Le référentiel cartographique contient 23 points : l’écart reste signalé, sans supprimer ni inventer de station.',
        'Fréquences publiées B1 : 6 min du lundi au samedi ; le dimanche et les jours fériés, 10 min de 06:00 à 11:00 puis 7 min de 11:00 à 21:00. La divergence avec le guide voyageur général qui annonce 6 min tous les jours est conservée.',
        'BRT : la fréquence publiée n’est pas transformée en compte à rebours d’un départ individuel. Le tableau par station reste masqué tant que les arrêts voyageurs actifs et les deux directions ne sont pas établis avec certitude.',
        'Assistant français et copilote wolof : les périodes de fréquence sont distinguées des heures de passage et de l’information temps réel.',
      ],
    },
    {
      date: '2026-10-11',
      title: 'Itinéraires multimodaux comparés, réglages appliqués et assistant wolof',
      items: [
        'Trajet : trois critères réellement calculés sur le réseau de référence — le plus rapide, le moins de correspondances, le moins de marche — avec les arrêts intermédiaires, les temps de marche et de battement, le tarif quand il est publié, et l’aller-retour recalculé dans l’autre sens. Une option n’est jamais dupliquée pour faire nombre : s’il en manque, c’est écrit.',
        'Correspondances : les pôles d’échange entre TER, BRT, DDD, AFTU et TATA sont déduits des positions déclarées (distance à vol d’oiseau portée à la marche, moins de 120 m entre deux arrêts d’un même pôle) et étiquetés « déclarée » ou « estimée ».',
        'Incertitude assumée : quand une ligne n’a pas de grille de fréquences publiée, le calcul bascule sur une fréquence estimée et la durée annoncée porte une marge plus large, affichée à côté du chiffre.',
        'Assistant : réponses en wolof aux questions en wolof, y compris transcrites phonétiquement (« naka laay def ngir dem garu ndakaaru »), trajet, arrêt le plus proche, où monter, correspondances, tarif, cadence et dernier départ. Le wolof produit est une base de phrases en attente de validation par des locuteurs, et cela reste dit.',
        'Paramètres : sections actives — mobilité, langue, accessibilité, unités, confidentialité et position, conditions d’utilisation, hors ligne. Chaque choix filtre réellement le calcul, change les unités affichées, pose l’échelle de texte et le contraste, autorise ou refuse la position et le micro.',
        'Mode hors ligne : le référentiel (arrêts, lignes, correspondances, tarifs publiés) est préparé sur l’appareil et vérifié par empreinte ; le fond de carte et le temps réel exigent toujours une connexion, et le panneau le dit.',
      ],
    },
    {
      date: '2026-10-11',
      title: 'Bouton Mobilités à proximité',
      items: [
        'Explorer : l’indication passive sous la recherche est remplacée par le bouton vert compact « Mobilités à proximité » (1 cm de haut).',
        'À l’ouverture, l’application demande l’autorisation GPS ; dès que la position est disponible, seuls les arrêts TER, stations BRT et arrêts DDD, AFTU et TATA situés à 1 km maximum s’affichent dans un espace dédié, sans modifier Mes destinations ni les réseaux de référence.',
        'La liste suit la position GPS. Ce sont des arrêts de référence, pas des positions de véhicules.',
      ],
    },
    {
      date: '2026-10-11',
      title: 'États de service, masquage des codes techniques et interactivité',
      items: [
        'États de service : chaque carte de réseau affiche désormais « Fin de service » (rouge) quand le service est terminé, « Reprise dans X min » (jaune) dans la dernière heure avant le démarrage, et le décompte normal (vert) en service actif. Le compte à rebours est masqué pendant la nuit.',
        'Heure de Dakar (UTC+0) : l’état de service est calculé exclusivement sur l’horloge locale de Dakar (Africa/Dakar), quel que soit le fuseau du téléphone.',
        'Codes hexadécimaux masqués : les codes couleur techniques (#003366, #00A859, etc.) ne sont plus affichés dans les textes de l’assistant, les réponses de recherche, ni la légende de la carte. Ils restent utilisés en interne pour le rendu visuel.',
        'Interactivité : les pastilles de la légende carte sont maintenant cliquables et ouvrent le détail du réseau correspondant.',
      ],
    },
    {
      date: '2026-10-10',
      title: 'Code couleur officiel des mobilités',
      items: [
        'Carte : le tracé TER est bleu ferroviaire cerclé de bleu nuit, le tracé BRT est vert électrique cerclé d’émeraude. Les puces d’arrêt reprennent la pastille du réseau.',
        'Pastilles : TER, BRT, DDD, AFTU et TATA utilisent leur couleur officielle sur l’écran principal, dans Réseaux de référence, les filtres et les listes d’arrêts.',
        'AFTU et TATA partagent la paire orange ambré / marron : AFTU s’affiche en ambre, TATA en marron, pour les distinguer sans sortir de la palette.',
        'Assistant et recherche : les étapes de correspondance et les résultats d’itinéraire reprennent le même code. DDD, AFTU et TATA n’ont toujours pas de tracé géographique publié.',
      ],
    },
    {
      date: '2026-10-10',
      title: 'Alertes : GPS, arrêts à proximité et synthèse IA temps réel',
      items: [
        'Géolocalisation : à l’ouverture de l’onglet Alertes, le GPS est activé automatiquement (avec votre accord) pour détecter les arrêts TER/BRT/DDD/TATA dans un rayon de 1,5 km autour de vous ; un bandeau indique l’état du GPS (localisé, en cours, refusé).',
        'Collecte des alertes : seules les perturbations actives et récentes sont affichées ; Direct rue reste un témoignage non vérifié, traité par l’Assistant.',
        'Synthèse IA : l’assistant résume les incidents confirmés en français et en wolof (modèle de base), sans créer de retard ni d’incident fictif.',
        'Classement : les alertes impactant les arrêts et lignes à proximité du voyageur s’affichent en premier (géofencing), avec pastille « À proximité » ; les alertes critiques (accident, route coupée) sont priorisées.',
        'Assistant : la question « Y a-t-il des bouchons sur mon trajet actuel ? » reçoit une réponse contextualisée à partir du résumé IA au lieu du message « pas de flux connecté » ; le wolof est joint comme seconde langue.',
      ],
    },
    {
      date: '2026-10-10',
      title: 'Copilote de mobilité : fenêtre fiabilisée, référentiel, wolof et voix',
      items: [
        'Assistant : la fenêtre reste ouverte et lisible — réponses au-dessus de la carte et des barres mobiles, état de chargement, envoi unique, défilement vers la dernière réponse ; « Ouvrir dans Trajet » garde la conversation.',
        'Assistant : questions libres branchées sur le référentiel des mobilités — station la plus proche, ligne qui dessert une destination, arrêts entre deux points, dernier départ publié, correspondances TER↔BRT, alternatives calculables, explication du trajet, état des connaissances ; questions de suivi (sens inverse, où descendre) sans répéter les lieux.',
        'Langues : réponses en français ou en wolof (modèles de base, à valider par des locuteurs), détection automatique des phrases mixtes, préférence Auto/FR/WO conservée.',
        'Voix : microphone et lecture audio des réponses quand le navigateur les fournit ; wolof parlé et voix wolof annoncés non pris en charge plutôt que simulés ; aucun audio enregistré par l’application.',
      ],
    },
    {
      date: '2026-10-10',
      title: 'Copilote local et comparaison des trajets de référence',
      items: [
        'Assistant : demandes de trajet avec priorité durée, marche ou correspondances et heure d’arrivée à Dakar ; lieux explicitement nommés seulement, tarif non comparable faute de données complètes.',
        'Trajet : comparaison facultative des variantes TER/BRT calculées, avec métriques et étapes, sans remplacer les courses directes publiées ni confondre leurs horaires avec les estimations.',
      ],
    },
    {
      date: '2026-10-10',
      title: 'Correctif d’accès : le bundle de production se charge à nouveau',
      items: [
        'Production : correction du découpage du bundle introduit le matin même — le paquet @react-leaflet/core retombait dans le chunk d’entrée, créant un cycle entre chunks qui plantait le chargement (page blanche) dans tous les navigateurs.',
        'Fiabilité : le contrôle de production exécute désormais réellement le bundle construit — chunks, montage de l’application, quatre piliers visibles — en plus des tests qui portent sur la source, et vérifie qu’aucun chunk n’importe le chunk d’entrée.',
      ],
    },
    {
      date: '2026-10-09',
      title: 'Horaires par station et par sens',
      items: [
        'Explorer : chaque réseau de référence se décline station par station — TER (13 gares, de Dakar à Diamniadio) et BRT (23 stations, de Petersen à Guédiawaye) affichent pour chaque arrêt le prochain créneau théorique dans chaque sens (aller et retour), dans le format de décompte habituel. Toucher une station la recentre sur la carte.',
        'Explorer : les créneaux par station descendent au même rythme que les décomptes des réseaux, projetés depuis la grille officielle déclarée et les temps de parcours de référence — jamais du temps réel.',
        'Explorer : AFTU, TATA et DDD entrent dans la même structure — leurs horaires par arrêt et par sens s’afficheront dès que des lignes seront publiées ; en attendant, aucun horaire n’est inventé.',
        'Explorer : raccourcis Maison, Boulot et Adresse plus compacts, et rapprochement des sections (recherche, destinations, réseaux) pour maximiser la zone visible des horaires.',
      ],
    },
    {
      date: '2026-10-09',
      title: 'Audit de sécurité et fiabilité',
      items: [
        'Réseau : les requêtes lentes sont annulées au bout de 12 secondes et l’application signale l’indisponibilité au lieu de rester figée.',
        'Sécurité : coordonnées sauvegardées validées, en-têtes de sécurité et politique de contenu au déploiement.',
        'Horaires : « service en cours » tient compte du jour courant, et non du jour recherché.',
        'Trajet : le résultat affiché correspond toujours aux points choisis ; une recherche plus récente remplace une recherche encore en cours.',
        'Accessibilité : listes et champs de recherche annoncés correctement aux lecteurs d’écran ; une erreur inattendue affiche un message de reprise.',
      ],
    },
    {
      date: '2026-10-09',
      title: 'Refonte UI/UX Ultra-Premium, pastilles compactes et mode sombre',
      items: [
        'Explorer : retrait de la mention redondante « DÉCOMPTE THÉORIQUE • PAS DE TEMPS RÉEL » sous le titre Réseaux de référence pour alléger l’interface.',
        'Raccourcis de destination : transformation des onglets Maison, Boulot et Adresse en pastilles horizontales compactes (pills) avec défilement discret et proximité immédiate avec la liste des réseaux.',
        'Hiérarchie typographique : contraste accru entre les noms de réseaux en gras fort (TER, BRT, DDD, AFTU, TATA), les décomptes tabulaires et les états secondaires.',
        'Micro-interactions et haptique : animations fluides et retour haptique lors de la sélection d’un réseau ou d’un raccourci.',
        'Mode sombre adaptatif : bascule fluide vers un thème sombre profond et prise en charge automatique de la préférence système.',
      ],
    },
    {
      date: '2026-10-09',
      title: 'Décomptes vivants, Trajet repensé, Direct rue',
      items: [
        'Explorer : le décompte de chaque mobilité descend en temps réel (créneau théorique calculé depuis la fréquence officielle déclarée) — jamais du temps réel.',
        'Explorer : « Mes destinations » passe au-dessus des réseaux de référence, pour un accès immédiat à Maison, Boulot et Adresse.',
        'Alertes : nouvelle vue « Direct rue » — les usagers signalent embouteillages, incidents, travaux et routes coupées. Signalements partagés si le serveur est disponible, sinon locaux, non vérifiés et retirés après 60 minutes.',
        'Trajet : titre « Planifier un trajet », couverture TER · BRT · DDD · TATA · AFTU, deux encadrés Départ/Destination avec inversion, et bouton « Rechercher mon itinéraire ».',
        'Trajet : la barre de recherche couvre les cinq mobilités et tous les arrêts déclarés (gares TER/SETER, stations BRT/SunuBRT, arrêts du snapshot). Un réseau sans arrêt déclaré l’explique au lieu d’être inventé.',
        'Résultats : durée, correspondances, ligne empruntée et prochain départ avec son point vert.',
        'Charte : vert signature renforcé sur les bordures, puces actives et boutons principaux ; les textes longs sont relégués dans Paramètres → État des données.',
      ],
    },
    {
      date: '2026-10-08',
      title: 'Un guide plus simple',
      items: [
        'Explorer affiche la carte en haut, la recherche « On va où ? » et les raccourcis Maison, Boulot et Adresse sur une même ligne.',
        'Textes agrandis ; recherche retirée de Trajet, Alertes et Paramètres ; détails de Paramètres repliables.',
        'La gare TER-09 s’affiche désormais sous le nom Keur Mbaye Fall.',
      ],
    },
    {
      date: '2026-10-08',
      title: 'Quatre piliers, données BRT exactes',
      items: [
        'Navigation en 4 onglets : Explorer (carte et guide de destination), Trajet (itinéraires), Alertes et Paramètres.',
        'Carte montée uniquement dans Explorer ; les panneaux occupent seuls les autres onglets.',
        'Slogan publicitaire retiré.',
        '23 stations BRT alignées sur les positions exactes des nœuds OpenStreetMap de la ligne B1 (relation 19961937).',
        'Panneau des environs porté à 5 km, avec flux des mobilités et horaires annoncés.',
      ],
    },
    {
      date: '2026-10 (précédent)',
      title: 'Réseau de référence et assistant',
      items: [
        'Réseau de référence TER (13 gares) + BRT, tracé superposé au fond OpenStreetMap avec arrêts cliquables.',
        'Calculateur multimodal TER + BRT et assistant local répondant sur les mêmes données.',
        'Itinéraires directs déclarés dans le snapshot publié (une montée, une descente).',
      ],
    },
    {
      date: '2026-10 (fondation)',
      title: 'Gouvernance des données',
      items: [
        'Pipeline staging → revue → publication avec journal chaîné par empreintes et comptes nominatifs.',
        'API locale de lecture (/api/network, /api/stops/*, /api/routes, /api/journeys) et console authentifiée.',
        'Auditeur GTFS Static en lecture seule et page de vérité : « pas de donnée, pas d’affirmation ».',
      ],
    },
  ]
  return (
    <section className="panel settings-panel" aria-label="Historique des mises à jour">
      <div className="panel-heading-row">
        <div>
          <span className="eyebrow">HISTORIQUE</span>
          <h2>Mises à jour.</h2>
          <p>Chaque version est un commit de ce dépôt : rien n’est publié silencieusement.</p>
        </div>
        <span className="explore-icon"><History size={19} /></span>
      </div>
      <ol className="changelog-list">
        {releases.map((release) => (
          <li key={release.date + release.title}>
            <span className="changelog-date">{release.date}</span>
            <strong>{release.title}</strong>
            <ul>
              {release.items.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  )
}

function GovernancePanel({
  state,
  onReload,
}: {
  state: GovernanceState
  onReload: () => void
}) {
  const summary = summarizeCatalog(state.datasets)
  const stageCounts: Record<string, number> = {
    staging: summary.total,
    review: summary.pendingReview,
    approval: summary.approved,
    publication: summary.published,
  }
  const showCounts = state.status === 'ready'

  return (
    <div className="governance-body" aria-label="Gouvernance des données">
      <div className="panel-heading-row">
        <div>
          <span className="eyebrow">SUIVI ET REVUE</span>
          <h3>Catalogue local.</h3>
          <p>Du staging à la publication, chaque étape laisse une trace vérifiable.</p>
        </div>
        <span className="governance-heading-icon"><Database size={19} /></span>
      </div>

      <div className={`governance-status governance-status-${state.status}`} role="status">
        {state.status === 'ready' && (
          <>
            <span className="governance-status-icon is-online"><Lock size={15} /></span>
            <div>
              <strong>Catalogue local vérifié</strong>
              <span>Catalogue local lu à {formatTimestamp(state.pipeline?.generatedAt ?? null)} · les écritures exigent un compte local authentifié, ci-dessous ou en CLI.</span>
            </div>
            <button type="button" className="governance-refresh" onClick={onReload} aria-label="Recharger le catalogue"><RefreshCw size={14} /></button>
          </>
        )}
        {state.status === 'loading' && (
          <>
            <span className="governance-status-icon is-loading"><RefreshCw size={15} className="is-spinning" /></span>
            <div><strong>Lecture du catalogue local…</strong><span>Les versions stagées et leur état de revue sont vérifiés à chaque lecture.</span></div>
          </>
        )}
        {state.status === 'offline' && (
          <>
            <span className="governance-status-icon is-offline"><AlertTriangle size={15} /></span>
            <div>
              <strong>Console hors ligne</strong>
              <span>{state.error} Démarrer l’API locale avec <code>npm run admin:api</code> puis recharger.</span>
            </div>
            <button type="button" className="governance-refresh" onClick={onReload} aria-label="Réessayer la connexion"><RefreshCw size={14} /></button>
          </>
        )}
        {state.status === 'idle' && (
          <>
            <span className="governance-status-icon"><Database size={15} /></span>
            <div><strong>Catalogue non chargé</strong><span>Ouvrir cette console interroge l’API locale : lecture publique, décisions authentifiées.</span></div>
          </>
        )}
      </div>

      <div className="governance-stage-strip">
        {GOVERNANCE_STAGES.map((stage) => (
          <div className={`governance-stage${stage.implemented ? '' : ' is-planned'}`} key={stage.id}>
            <span className="governance-stage-count">{showCounts ? stageCounts[stage.id] ?? 0 : '—'}</span>
            <strong>{stage.label}</strong>
            <span className="governance-stage-note">{stage.implemented ? stage.requirement : 'Non implémentée · rien n’est exposé publiquement'}</span>
          </div>
        ))}
      </div>

      <div className="governance-list-heading">
        <span>VERSIONS STAGÉES</span>
        <span className="source-count">{showCounts ? `${summary.total} lue${summary.total > 1 ? 's' : ''}` : 'catalogue non chargé'}</span>
      </div>

      {state.status === 'ready' && state.datasets.length === 0 && (
        <div className="governance-empty">
          <span className="governance-empty-icon"><FileCheck2 size={18} /></span>
          <div>
            <strong>Aucune version stagée</strong>
            <span>Le staging s’effectue avec <code>npm run stage:gtfs</code> sur une archive de données contrôlée.</span>
          </div>
        </div>
      )}

      {state.status === 'ready' && state.datasets.length > 0 && (
        <ul className="governance-dataset-list">
          {state.datasets.map((dataset) => (
            <li className="governance-dataset" key={dataset.datasetId}>
              <div className="governance-dataset-head">
                <strong>{dataset.operator ?? 'Opérateur non déclaré'}</strong>
                <span className={`governance-badge governance-badge-${dataset.reviewStatus.toLowerCase()}`}>
                  {reviewStatusLabel(dataset.reviewStatus)}
                </span>
              </div>
              <span className="governance-dataset-id">{dataset.datasetId}</span>
              <dl className="governance-dataset-meta">
                <div><dt>Version</dt><dd>{dataset.datasetVersion ?? 'inconnue'}</dd></div>
                                <div><dt>Validité</dt><dd>{validityStatusLabel(dataset.validityStatus)}</dd></div>
                <div><dt>Intégrité</dt><dd>{integrityLabel(dataset)}</dd></div>
                <div><dt>Décision</dt><dd>{dataset.reviewerId ? `${dataset.reviewerId} · ${formatTimestamp(dataset.reviewedAt)}` : 'aucune décision'}</dd></div>
                <div><dt>Publication</dt><dd>{dataset.publicationStatus}</dd></div>
              </dl>
            </li>
          ))}
        </ul>
      )}

      <div className="governance-checklist">
        <span className="eyebrow">ATTESTATIONS OBLIGATOIRES</span>
        <ul>
          {REQUIRED_ATTESTATIONS.map((item) => (
            <li key={item.id}><History size={13} /><span>{item.label}</span></li>
          ))}
        </ul>
      </div>

      {state.status === 'ready' && <ConsolePanel datasets={state.datasets} onChanged={onReload} />}

      <div className="source-governance-note">
        <ShieldCheck size={16} />
        <p><strong>Une approbation ne publie rien.</strong> Les décisions sont enregistrées par un acteur authentifié — console connectée ou CLI — dans un journal chaîné ; la publication est une étape séparée qui gèle un snapshot daté et haché, et un retour en arrière ajoute une entrée sans rien effacer.</p>
      </div>
    </div>
  )
}

export default App

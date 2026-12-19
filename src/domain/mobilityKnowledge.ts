/** Mémoire documentaire embarquée, indépendante du GTFS et du calculateur.
 * Les points de passage textuels ne sont PAS des arrêts géolocalisés ni des
 * courses. Aucun horaire, sens retour ou transfert pédestre n'en est déduit.
 * Voir docs/mobility-research-2026-10-10.md pour les vérifications et lacunes.
 */
import { DDD_PUBLISHED_ROUTES } from '../data/dddPublishedRoutes'
import { DDD_TERMINUS_NOTICES } from '../data/dddTerminusNotices'
import { DDD_233_SERVICE } from '../data/ddd233ServiceCadence'
import { DDD_PUBLISHED_DEPARTURE_WINDOWS } from '../data/dddPublishedDepartureWindows'
import { DDD1_TABLE, DDD1_TOWARD_PARCELLES } from '../data/ddd1OperatorStops'
import catalog from '../data/mobility-lines.json'
import tataCatalog from '../data/tata-lines.json'
import { AFTU_TATA_PUBLIC_LINE_CATALOG, AFTU_TATA_SHARED_ROUTE_KEYS, detailedRouteIdentity, detailedRouteKey } from './publicBusLineCatalog'
import { formatFrequencyPeriod, NETWORK_REFERENCE_DATA } from './frequencies'
import { searchCorridorStops } from './corridors'
import { BUS_OPERATOR_CONTACTS } from './busOperatorContacts'
import { validatedDirectionalSheetsFor } from './validatedAftuDirectionalSheets'
import { documentaryDirections } from './documentaryGraph'
import { isFreshTrafficInstant, trafficInstant, TRAFFIC_ALERT_TTL_MS } from './trafficFreshness'

export const KNOWLEDGE_CHECKED_AT = '2026-10-10'
export const BUS_LINES = catalog
export type BusLine = typeof BUS_LINES[number] | (Omit<typeof BUS_LINES[number], 'network'> & { network: 'tata' })
export const TATA_BUS_LINES = tataCatalog as unknown as readonly BusLine[]
const detailedTataCodes = new Set(TATA_BUS_LINES.map((line) => line.code))
/** Aucun numéro TATA supplémentaire n'est affiché séparément dans le réseau unifié. */
export const TATA_CATALOG_FALLBACK_LINES: readonly BusLine[] = AFTU_TATA_PUBLIC_LINE_CATALOG
  .filter((line) => line.network === 'tata' && !detailedTataCodes.has(line.line)
    && !AFTU_TATA_SHARED_ROUTE_KEYS.has(detailedRouteKey({ code: line.line, origin: line.origin, destination: line.destination })))
  .map((line) => ({
    network: 'tata' as const,
    code: line.line,
    origin: line.origin,
    destination: line.destination,
    sourceUrl: line.sourceUrl,
    consultedAt: '2026-11-14',
    publishedAt: null,
    waypoints: [],
    detailSourceUrl: line.sourceUrl,
    note: 'Terminus issu du catalogue TATA ; séquence détaillée non disponible dans le dépôt.',
  }))
/** Complément distant candidat : il ne remplace jamais les fiches locales validées. */
let remoteCandidateLines: BusLine[] = []

/** Tous les itinéraires détaillés et les fiches de terminus TATA manquantes. */
export const UNIFIED_BUS_LINES: readonly BusLine[] = uniqueEquivalentLines([...BUS_LINES, ...TATA_BUS_LINES, ...TATA_CATALOG_FALLBACK_LINES])
export interface KnowledgeReply { text: string; lineId?: string; traffic?: true }

export interface RemoteTrafficIncident {
  id: string
  title: string
  description?: string | null
  incident_type?: string | null
  severity?: string | null
  status: string
  area_label?: string | null
  observed_at?: string | null
  expires_at?: string | null
  source_url?: string | null
  source_published_at?: string | null
  traffic_source_id?: string | null
}
export interface RemoteTrafficSource {
  id: string
  name: string
  source_type?: string | null
  url?: string | null
  status: string
  last_checked_at?: string | null
}
export interface RemoteTrafficSnapshot {
  generated_at: string
  realtime: false
  confirmed_traffic_incidents: RemoteTrafficIncident[]
  traffic_candidates: RemoteTrafficIncident[]
  traffic_sources: RemoteTrafficSource[]
}
export interface RemoteMobilityGraph {
  generated_at: string
  graph_only: true
  networks: Array<{ id: string; code: string; name?: string | null }>
  lines: Array<{ id: string; network_id: string; code: string; public_name?: string | null; status: string; source_id?: string | null }>
  directions: Array<{
    id: string
    line_id: string
    direction_code: string
    origin_label?: string | null
    destination_label?: string | null
    status: string
    direction_method?: string | null
    direction_notes?: string | null
  }>
  ordered_line_stops: Array<{
    id: string
    direction_id: string
    stop_id: string
    stop_sequence: number
    stop?: { id: string; canonical_name: string; aliases?: string[] | null } | null
  }>
  reference_stops: Array<{ id: string; canonical_name: string; aliases?: string[] | null; location?: unknown; status?: string }>
  stop_network_memberships: Array<{
    stop_id: string
    canonical_name?: string | null
    network_codes: string[]
    line_codes: string[]
    direction_codes: string[]
    has_geolocation: boolean
    interchange_status: string
    physical_interchange_verified: boolean
  }>
  service_patterns: Array<{
    id: string
    direction_id: string
    pattern_type: string
    period_label?: string | null
    service_start?: string | null
    service_end?: string | null
    headway_minutes?: number | null
    headway_min_minutes?: number | null
    headway_max_minutes?: number | null
    expected_wait_minutes?: number | null
    service_start_earliest?: string | null
    service_start_latest?: string | null
    service_end_earliest?: string | null
    service_end_latest?: string | null
    status: string
    notes?: string | null
  }>
  transfers: Array<{
    id: string
    from_stop_id: string
    to_stop_id: string
    walking_distance_m?: number | null
    walking_duration_seconds?: number | null
    accessibility_status?: string | null
    status: string
    label?: string | null
    notes?: string | null
    from_stop?: { id: string; canonical_name: string } | null
    to_stop?: { id: string; canonical_name: string } | null
  }>
  data_assertions: Array<Record<string, unknown>>
  mobility_sources: Array<{ id: string; name: string; url?: string | null; reliability_level?: string | null }>
}
let remoteMobilityGraph: RemoteMobilityGraph | null = null
export function setRemoteMobilityGraph(graph: RemoteMobilityGraph | null): void {
  remoteMobilityGraph = graph
}

/** Lecture en lecture seule du graphe documentaire chargé à la demande. */
export function getRemoteMobilityGraph(): RemoteMobilityGraph | null {
  return remoteMobilityGraph
}
let remoteTrafficSnapshot: RemoteTrafficSnapshot | null = null
const trafficListeners = new Set<() => void>()
export function setRemoteTrafficSnapshot(snapshot: RemoteTrafficSnapshot | null): void {
  remoteTrafficSnapshot = snapshot
  for (const notify of trafficListeners) notify()
}
/** Recompute traffic bubbles only when evidence changes or reaches expiry. */
export function subscribeTraffic(notify: () => void) {
  trafficListeners.add(notify)
  return () => { trafficListeners.delete(notify) }
}
export function nextTrafficExpiry(now: number): number {
  const snapshot = remoteTrafficSnapshot
  if (!snapshot || !isFreshTrafficInstant(snapshot.generated_at, now)) return Infinity
  let end = trafficInstant(snapshot.generated_at)! + TRAFFIC_ALERT_TTL_MS
  for (const row of [...snapshot.confirmed_traffic_incidents, ...snapshot.traffic_candidates]) {
    for (const date of [row.observed_at, row.source_published_at]) {
      if (isFreshTrafficInstant(date, now)) end = Math.min(end, trafficInstant(date)! + TRAFFIC_ALERT_TTL_MS)
    }
    const explicit = trafficInstant(row.expires_at)
    if (explicit !== null && explicit > now) end = Math.min(end, explicit)
  }
  for (const source of snapshot.traffic_sources) {
    if (isFreshTrafficInstant(source.last_checked_at, now)) {
      end = Math.min(end, trafficInstant(source.last_checked_at)! + TRAFFIC_ALERT_TTL_MS)
    }
  }
  return end
}

export function setRemoteCandidateLines(lines: readonly BusLine[]): void {
  remoteCandidateLines = [...lines]
}

const SOURCES = {
  ddd: BUS_OPERATOR_CONTACTS.ddd.sourceUrl,
  aftu: 'https://cetud.sn/reseaux-de-transport/aftu/',
  aftuLines: BUS_OPERATOR_CONTACTS.aftu.sourceUrl,
  dddLines: 'https://demdikk.sn/reseau-urbain-dakar/',
  brtGuide: 'https://cetud.sn/wp-content/uploads/2024/11/sunubrt-guide-du-voyageur-vf.pdf',
  brtContact: 'https://sunubrt.sn/',
  terStations: 'https://sentersa.sn/gares-et-haltes/',
  terServices: 'https://sentersa.sn/service-en-gare/',
  terHours: 'https://www.terdakar.sn/les_horaires_des_trains/',
  terFares: 'https://www.terdakar.sn/ticket-voyage-aller-simple-de-quoi-s-agit-il/',
  terSubscriptions: 'https://www.terdakar.sn/quel-titre-choisir/',
  terOffers: 'https://www.terdakar.sn/les-offres-ter-de-dakar/',
  traffic: 'https://cetud.sn/observatoire/indicateurs-de-trafic/',
} as const

function source(url: string, publishedAt?: string | null, consultedAt = KNOWLEDGE_CHECKED_AT): string {
  const consultation = consultedAt ? `Consultée le ${consultedAt}` : 'Date de consultation non précisée'
  return `\nSource : ${url}\n${consultation}${publishedAt ? ` · publication du ${publishedAt}` : ' · date de publication non précisée'}. Référence documentaire, pas un suivi en direct.`
}
export function normalizeMobility(text: string): string {
  return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[’']/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim()
}
function key(line: BusLine): string { return `${line.network}:${line.code}` }
function isRemoteCandidate(line: BusLine): boolean {
  return remoteCandidateLines.some((candidate) => key(candidate) === key(line))
}
function graphLineFor(line: BusLine) {
  if (!remoteMobilityGraph) return undefined
  const network = remoteMobilityGraph.networks.find((item) => item.code === line.network)
  if (!network) return undefined
  return remoteMobilityGraph.lines.find((item) => item.network_id === network.id && item.code === line.code)
}
function graphDirectionsFor(line: BusLine) {
  const graphLine = graphLineFor(line)
  if (!remoteMobilityGraph || !graphLine) return []
  return documentaryDirections(remoteMobilityGraph, graphLine.id).map((entry) => ({
    direction: entry.direction,
    stops: entry.stops,
    stopIds: entry.stopIds,
    segments: entry.segments,
    issues: entry.issues,
    valid: entry.valid,
  }))
}
function isReturnDirection(directionCode: string, method?: string | null): boolean {
  return /return|inbound|retour/i.test(directionCode) || /return|reverse/i.test(method ?? '')
}
function formatPattern(pattern: RemoteMobilityGraph['service_patterns'][number]): string {
  const period = pattern.period_label === 'peak' ? 'pointe'
    : pattern.period_label === 'off_peak' ? 'hors pointe'
      : pattern.period_label === 'network_average' ? 'moyenne réseau'
        : pattern.period_label?.trim() || 'service'
  const interval = pattern.headway_min_minutes != null && pattern.headway_max_minutes != null
    ? `${pattern.headway_min_minutes}–${pattern.headway_max_minutes} min`
    : pattern.headway_minutes != null ? `${pattern.headway_minutes} min` : ''
  const start = pattern.service_start_earliest && pattern.service_start_latest
    ? `${pattern.service_start_earliest.slice(0, 5)}–${pattern.service_start_latest.slice(0, 5)}`
    : ''
  const end = pattern.service_end_earliest && pattern.service_end_latest
    ? `${pattern.service_end_earliest.slice(0, 5)}–${pattern.service_end_latest.slice(0, 5)}`
    : ''
  const window = start || end ? ` ; fenêtre ${start || '—'} à ${end || '—'}` : ''
  const wait = pattern.expected_wait_minutes != null ? ` ; attente de référence ${pattern.expected_wait_minutes} min` : ''
  const status = pattern.status === 'verified' ? 'validé' : 'à confirmer'
  return `${period} : ${interval || 'fréquence non précisée'}${window}${wait} (${status})`
}
function graphSupplement(line: BusLine, text: string): string {
  if (!remoteMobilityGraph) return ''
  const details = graphDirectionsFor(line)
  if (!details.length) return ''
  const sections: string[] = []
  const asksStops = /\b(arret|arrets|itineraire|parcours|aller|retour|sens)\b/.test(text)
  const asksFrequency = /\b(prochain|attente|passage|frequence|horaire|horaires|heure|depart)\b/.test(text)
  const asksTransfer = /\b(correspondance|correspondances|changer|transfert)\b/.test(text)

  if (asksStops) {
    const returnOnly = /\bretour\b/.test(text) && !/\baller\b|deux sens|aller retour/.test(text)
    const stopLines = details.flatMap(({ direction, valid, segments, issues }) => {
      const isReturn = isReturnDirection(direction.direction_code, direction.direction_method)
      const explicitDirection = direction.direction_method === 'source_documented' && direction.origin_label?.trim() && direction.destination_label?.trim()
        ? `${direction.origin_label.trim()} → ${direction.destination_label.trim()}`
        : null
      const directionLabel = explicitDirection ?? (isReturn ? 'Retour'
        : /outbound|aller/i.test(direction.direction_code) ? 'Aller' : direction.direction_code)
      if (returnOnly && !isReturn) return []
      if (line.waypoints.length && !isReturn) return []
      if (!segments.length) return []
      const label = directionLabel
      const derivedReturn = isReturn && (/reverse|derived/i.test(direction.direction_method ?? '') || /reverse|derived/i.test(direction.direction_code))
      const status = derivedReturn ? 'candidat partiel — sens inverse candidat, non certifié' : valid && direction.status === 'verified' ? 'vérifié' : valid ? 'séquence documentée · candidat à confirmer' : 'candidat incomplet'
      const fragments = segments.map((segment) => segment.stops.join(' → ')).join(' … ')
      const warnings = issues.length ? ` [${issues.join(', ')}]` : ''
      return [`${label} (${status}) : ${fragments}${warnings}`]
    })
    if (stopLines.length) sections.push(`Séquences et fragments connus du graphe central :\n${stopLines.join('\n')}\nLes fragments séparés par « … » ne sont pas raccordés : des arrêts ou rangs intermédiaires restent à documenter.`)
    if (details.some((item) => isReturnDirection(item.direction.direction_code, item.direction.direction_method) && item.segments.length === 0)) {
      sections.push('Une revendication de sens retour existe, mais aucun fragment d’arrêt exploitable n’est disponible pour le moment.')
    }
  }

  if (asksFrequency) {
    const patternLines = details.flatMap(({ direction }) => {
      const patterns = remoteMobilityGraph!.service_patterns.filter((pattern) => pattern.direction_id === direction.id && ['candidate', 'verified'].includes(pattern.status))
      const explicitDirection = direction.direction_method === 'source_documented' && direction.origin_label?.trim() && direction.destination_label?.trim()
        ? `${direction.origin_label.trim()} → ${direction.destination_label.trim()}` : null
      const label = explicitDirection ?? (isReturnDirection(direction.direction_code, direction.direction_method) ? 'Retour' : 'Aller')
      return patterns.map((pattern) => `${label} — ${formatPattern(pattern)}`)
    })
    if (patternLines.length) sections.push(`Repères de fréquence centralisés (distincts des séquences d’arrêts et sans prochain passage en direct) :\n${patternLines.join('\n')}`)
  }

  if (asksTransfer) {
    const stopIds = new Set(details.flatMap(({ stopIds }) => stopIds))
    const shared = remoteMobilityGraph.stop_network_memberships.filter((item) =>
      stopIds.has(item.stop_id) && item.network_codes.length > 1
    )
    const transfers = remoteMobilityGraph.transfers.filter((item) =>
      ['candidate', 'verified'].includes(item.status)
        && (stopIds.has(item.from_stop_id) || stopIds.has(item.to_stop_id))
    )
    const referenceNames = new Map(remoteMobilityGraph.reference_stops
      .filter((stop) => typeof stop.canonical_name === 'string' && stop.canonical_name.trim())
      .map((stop) => [stop.id, stop.canonical_name]))
    const sharedText = shared.slice(0, 8).map((item) =>
      `${item.canonical_name?.trim() || referenceNames.get(item.stop_id) || item.stop_id} (${item.network_codes.join('/')})`
    )
    const transferText = transfers.slice(0, 5).map((item) => {
      const label = item.label?.trim() || `${referenceNames.get(item.from_stop_id) ?? 'arrêt'} ↔ ${referenceNames.get(item.to_stop_id) ?? 'arrêt'}`
      const distance = item.walking_distance_m != null
        ? `${item.walking_distance_m} m (indication du graphe ; marche non validée)`
        : 'distance non précisée'
      const status = item.status === 'verified' ? 'donnée documentaire vérifiée, accès à confirmer' : 'candidat'
      return `${label} — ${distance} (${status})`
    })
    if (sharedText.length || transferText.length) {
      sections.push(`Correspondances potentielles, non confirmées sur le terrain :\n${[...sharedText, ...transferText].join('\n')}\nUn nom partagé ou une distance indicative ne garantit pas un chemin piéton praticable.`)
    } else {
      sections.push('Aucune correspondance répertoriée dans le graphe central pour cette ligne ; la recherche de candidats reste ouverte.')
    }
  }

  return sections.join('\n\n')
}
/** Libellé voyageur d'un réseau ; l'identifiant interne `aftu_tata` ne s'affiche jamais. */
function networkLabel(network: string): string {
  return network === 'aftu_tata' ? 'AFTU / TATA' : network.toUpperCase()
}

/** Numéros documentés, dédoublonnés et triés pour rester lisibles. */
function documentedCodes(lines: readonly BusLine[]): string[] {
  const codes = [...new Set(lines.map((line) => line.code))]
  return codes.sort((a, b) => a.localeCompare(b, 'fr', { numeric: true }))
}

function label(line: BusLine): string {
  const network = line.network === 'ddd' ? 'DDD' : 'AFTU / TATA'
  return `${network} ${line.code} : ${line.origin} ↔ ${line.destination}`
}
function explicitNetworks(text: string): string[] {
  return [(/\b(ddd|dem dikk)\b/.test(text) ? 'ddd' : ''), (/\b(aftu|tata)\b/.test(text) ? 'aftu_tata' : '')].filter(Boolean)
}
function belongsToNetwork(line: BusLine, network: string): boolean {
  return network === 'aftu_tata' ? line.network === 'aftu' || line.network === 'tata' : line.network === network
}
function routeSignature(line: BusLine): string {
  // Keep distinct remote candidate claims even when both lack a complete waypoint sequence.
  // Local catalogue deduplication retains its historical route identity rules.
  const identity = detailedRouteIdentity(line)
  return remoteCandidateLines.includes(line) ? `${identity}|candidate:${line.note ?? ''}` : identity
}
function uniqueEquivalentLines(lines: readonly BusLine[]): BusLine[] {
  const merged = new Map<string, BusLine>()
  for (const line of lines) {
    const signature = routeSignature(line)
    const previous = merged.get(signature)
    if (!previous || line.waypoints.length > previous.waypoints.length) merged.set(signature, line)
  }
  return [...merged.values()]
}
/** Réponse pour une ligne dont un ou deux sens complets sont déjà validés.
 * Les libellés viennent de la fiche directionnelle, jamais recopiés dans le
 * catalogue : un seul sens documenté ne devient jamais l'autre par inversion. */
function validatedDirectionalDetail(line: BusLine, text: string): string | null {
  if (line.network !== 'aftu') return null
  const sheets = validatedDirectionalSheetsFor(line.code)
  const sides = [
    ['aller', sheets.outbound],
    ['retour', sheets.inbound],
  ] as const
  const documented = sides.filter(([, sheet]) => sheet)
  if (documented.length === 0) return null
  const returnOnly = /\bretour\b/.test(text) && !/\baller\b|deux sens|aller retour|aller-retour/.test(text)
  const listed = returnOnly ? documented.filter(([label]) => label === 'retour') : documented
  const blocks = listed.map(([label, sheet]) => {
    const labels = sheet!.labels
    return `${label === 'aller' ? 'Sens aller' : 'Sens retour'} (${labels.length} arrêts, ${labels[0]} → ${labels[labels.length - 1]}) :\n${labels.join(' → ')}`
  })
  const both = documented.length === 2
  const caveat = both
    ? 'Les deux sens sont enregistrés séparément, dans l’ordre fourni ; le retour n’est pas l’aller inversé.'
    : 'Un seul sens est documenté : je ne déduis pas l’autre en inversant la liste.'
  return `${blocks.join('\n\n')}\nCes libellés sont des repères d’itinéraire dans l’ordre validé, pas des quais géolocalisés ni des horaires de passage. ${caveat}`
}

/** Only exact-endpoint, non-conflicting DDD orders may supplement an empty local sheet. */
function publishedDddOrder(line: BusLine) {
  if (line.network !== 'ddd' || isRemoteCandidate(line)) return null
  return DDD_PUBLISHED_ROUTES.find((route) => route.line === line.code
    && route.kind === 'published_order' && !route.sourceConflict
    && !route.sourceDirectionNote?.startsWith('CONFLIT SOURCE')
    && route.origin === line.origin && route.destination === line.destination) ?? null
}

function publishedDddConflict(line: BusLine) {
  if (line.network !== 'ddd' || isRemoteCandidate(line)) return null
  return DDD_PUBLISHED_ROUTES.find((route) => route.line === line.code
    && route.origin === line.origin && route.destination === line.destination
    && (route.sourceConflict?.startsWith('CONFLIT SOURCE')
      || route.sourceDirectionNote?.startsWith('CONFLIT SOURCE'))) ?? null
}

/** Published bounds and line-level cadence are not stop departures or live countdowns. */
function serviceInformation(line: BusLine): string {
  const unavailable = 'Aucun prochain départ fiable ni compte à rebours pour cette fiche.'
  if (line.network !== 'ddd' || isRemoteCandidate(line)) return unavailable
  if (line.code === '233') {
    const { weekday, saturday, sunday } = DDD_233_SERVICE.days
    const period = (value: typeof weekday | typeof saturday | typeof sunday) =>
      `${value.first}–${value.last}, fréquence ${value.headwayMinutes} min`
    return `Cadence de ligne confirmée dans les deux sens : semaine ${period(weekday)} ; samedi ${period(saturday)} ; dimanche ${period(sunday)}. Ce sont des repères de service, pas des heures de passage ni un compte à rebours. ${unavailable}`
  }
  if (line.code === '1') {
    const windows = DDD_PUBLISHED_DEPARTURE_WINDOWS.filter((item) => item.service === 'Ligne 1')
    if (windows.length) return `Premiers et derniers départs publiés : ${windows.map((item) => `${item.origin} ${item.firstDeparture}–${item.lastDeparture}`).join(' ; ')}. Aucun intervalle entre les bus n’est publié ici ; prochain départ non calculable. ${unavailable}`
  }
  const notice = DDD_TERMINUS_NOTICES.find((item) => item.code === line.code
    && item.source === 'Dem Dikk' && item.kind === 'bounds' && !item.separateVariant && item.code !== '218')
  if (notice) return `Premiers et derniers départs annoncés (publication du ${notice.publication}) : ${notice.facts.map((fact) => `${fact.from} ${fact.morning}–${fact.evening}`).join(' ; ')}. Ces bornes ne donnent aucun intervalle ni passage intermédiaire. ${unavailable}`
  return unavailable
}

function lineReply(line: BusLine, question: string): KnowledgeReply {
  const text = normalizeMobility(question)
  let detail: string
  const returnOnly = /\bretour\b/.test(text) && !/\baller\b|deux sens|aller retour/.test(text)
  const validatedDetail = /\b(prochain|prochaine|attente|passage|frequence|horaire|horaires|heure|depart|prix|tarif|ticket|cout|coute|payer)\b/.test(text)
    ? null
    : validatedDirectionalDetail(line, text)
  if (validatedDetail) {
    detail = validatedDetail
  } else if (/\b(correspondance|correspondances|changer|transfert)\b/.test(text)) {
    detail = line.waypoints.some((point) => /gare (ter|de dakar)/i.test(point))
      ? 'La fiche mentionne la gare TER / gare de Dakar comme point de passage. Cela fournit un repère pour rejoindre le TER, mais l’arrêt bus précis, le chemin piéton, les horaires coordonnés et le billet combiné ne sont pas validés ici.'
      : 'Aucune correspondance garantie documentée. Un quartier commun ne confirme ni le même arrêt, ni un chemin piéton sûr, ni des horaires coordonnés.'
  } else if (/\b(prochain|prochaine|attente|passage|frequence|horaire|horaires|heure|depart)\b/.test(text) && !/\b(ou|arrets|itineraire|parcours)\b/.test(text)) {
    detail = serviceInformation(line)
  } else if (/\b(prix|tarif|ticket|cout|coute|payer)\b/.test(text)) {
    detail = 'Tarif de cette ligne non documenté dans la base consultée : à confirmer auprès du receveur ou de l’opérateur.'
  } else if (returnOnly && line.network === 'ddd' && line.code === '1' && !graphDirectionsFor(line).some((item) => isReturnDirection(item.direction.direction_code, item.direction.direction_method) && item.valid)) {
    detail = `Retour partiel après Leclerc, ${DDD1_TOWARD_PARCELLES.length} repères dans l’ordre publié :\n${DDD1_TOWARD_PARCELLES.join(' → ')}\nCette portion ne constitue pas un parcours retour complet ni un horaire de passage.${source(DDD1_TABLE, null, '2026-11-13')}`
  } else if (returnOnly && line.network === 'ddd' && !graphDirectionsFor(line).some((item) => isReturnDirection(item.direction.direction_code, item.direction.direction_method) && item.valid)) {
    detail = 'Le détail du sens retour n’est pas confirmé. Je n’inverse pas la liste publiée.'
  } else if (line.waypoints.length) {
    const graphDetails = graphDirectionsFor(line)
    const hasGraphReturn = graphDetails.some((item) =>
      isReturnDirection(item.direction.direction_code, item.direction.direction_method) && item.valid
    )
    const hasInvalidGraphReturn = graphDetails.some((item) =>
      isReturnDirection(item.direction.direction_code, item.direction.direction_method) && !item.valid
    )
    detail = returnOnly && hasGraphReturn
      ? 'Séquence retour disponible dans le graphe central.'
      : returnOnly && hasInvalidGraphReturn
        ? 'Aucune séquence retour cohérente n’est disponible dans le graphe central pour cette ligne.'
        : `${isRemoteCandidate(line) ? 'Séquence directionnelle candidate' : 'Points de passage dans le sens publié'} :\n${line.waypoints.join(' → ')}\nCe sont des repères d’itinéraire, pas une liste d’arrêts géolocalisés. Le détail du sens retour n’est pas confirmé.`

  } else {
    const published = publishedDddOrder(line)
    const conflict = publishedDddConflict(line)
    detail = conflict
      ? `Séquence publiée non attribuable avec certitude : ${conflict.sourceConflict ?? conflict.sourceDirectionNote} Aucun parcours complet n’est validé pour cette fiche.${source(conflict.sourceUrl, null, conflict.retrievedOn)}`
      : published
        ? `${published.stops.length} repères dans l’ordre publié :\n${published.stops.join(' → ')}\nOrdre documentaire seulement, pas des quais ni des horaires vérifiés. Retour non établi.${source(published.sourceUrl, null, published.retrievedOn)}`
        : 'Terminaux documentés ; arrêts intermédiaires pas encore transcrits pour ce parcours. Consultez l’opérateur pour le détail.'
  }
  const supplement = graphSupplement(line, text)
  if (supplement) detail += `\n\n${supplement}`
  const candidateNote = isRemoteCandidate(line)
    ? 'Donnée directionnelle candidate de la mémoire centrale : elle complète le catalogue hors ligne, sans remplacer les fiches déjà validées.\n'
    : ''
  return { text: `${candidateNote}${label(line)}\n${detail}${line.note ? `\nAttention : ${line.note}` : ''}${source(line.detailSourceUrl ?? line.sourceUrl, line.publishedAt, line.consultedAt)}`, lineId: key(line) }
}


function groupedLineReply(matches: readonly BusLine[], question: string, code: string): KnowledgeReply {
  const groups = new Map<string, { label: string; variants: BusLine[] }>()
  for (const line of matches) {
    const network = line.network === 'ddd' ? 'ddd' : 'aftu_tata'
    const groupKey = `${network}:${line.code}`
    const group = groups.get(groupKey) ?? {
      label: network === 'ddd' ? 'DDD' : 'AFTU / TATA',
      variants: [],
    }
    group.variants.push(line)
    groups.set(groupKey, group)
  }

  const includeStops = /\b(itineraire|parcours|arrets|aller|retour)\b/.test(normalizeMobility(question))
  const appendVariants = (variants: readonly BusLine[]) => {
    if (variants.length <= 1) return ''
    const details = variants.slice(1).map((line) =>
      `• Variante de terminus : ${line.origin} ↔ ${line.destination}${includeStops && line.waypoints.length ? `\n  Arrêts propres à cette variante : ${line.waypoints.join(' → ')}` : ''}${source(line.detailSourceUrl ?? line.sourceUrl, line.publishedAt, line.consultedAt)}`
    )
    return `\n\nVariantes documentaires du même numéro, conservées séparément sans mélanger leurs arrêts :\n${details.join('\n')}`
  }

  const entries = [...groups.values()]
  if (entries.length === 1) {
    const group = entries[0]
    const reply = lineReply(group.variants[0], question)
    return { ...reply, text: `${reply.text}${appendVariants(group.variants)}` }
  }

  return {
    text: `Plusieurs mobilités portent le numéro ${code}. Chaque mobilité est présentée une seule fois, avec ses variantes d’itinéraire conservées séparément.\n\n${entries.map((group) => {
      const reply = lineReply(group.variants[0], question)
      return `${reply.text}${appendVariants(group.variants)}`
    }).join('\n\n')}`,
  }
}

export function busKnowledgeSummary(): string {
  const ddd = UNIFIED_BUS_LINES.filter((line) => line.network === 'ddd').length
  const aftuTata = new Set(UNIFIED_BUS_LINES.filter((line) => belongsToNetwork(line, 'aftu_tata')).map((line) => line.code)).size
  const consultedDates = [...new Set(UNIFIED_BUS_LINES.map((line) => line.consultedAt).filter(Boolean))].sort()
  const consultation = consultedDates.length
    ? `Fiches consultées du ${consultedDates[0]} au ${consultedDates.at(-1)}.`
    : `Date de consultation des fiches non précisée (référence documentaire générale : ${KNOWLEDGE_CHECKED_AT}).`
  return `Mémoire documentaire DDD / AFTU / TATA : ${ddd} fiches DDD et ${aftuTata} numéros de ligne AFTU / TATA, dont ${UNIFIED_BUS_LINES.filter((line) => line.waypoints.length).length} parcours avec points de passage transcrits. ${consultation} Ce référentiel n’est pas exhaustif. Les parcours AFTU et TATA sont présentés dans un seul réseau ; les fiches sources restent conservées pour leur provenance. Les tarifs par bus, arrêts géolocalisés et correspondances garanties restent à compléter.`
}

export function generalFareReply(): string {
  return `Tarifs de référence :\n• TER : 500 / 1 000 / 1 500 F CFA pour 1 / 2 / 3 zones en 2e classe ; 2 500 F CFA en 1re classe.\n• BRT : 400 F CFA dans une même zone ; 500 F CFA en franchissant une ou deux limites de zones.\n• DDD/AFTU : tarifs par ligne non documentés ici.\nCes tarifs ne permettent pas de calculer le coût complet d’une correspondance ni de garantir une promotion.${source(SOURCES.terFares)}${source(SOURCES.brtGuide)}`
}

function formatTrafficDate(value?: string | null): string {
  if (!value) return 'date non précisée'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'short' }).format(date)
}

function trafficKnowledgeReply(now: number): string {
  const snapshot = remoteTrafficSnapshot
  if (!snapshot) {
    return `Aucun flux de circulation en temps réel n’est connecté. Les indicateurs CETUD consultés sont des statistiques historiques (2020–2024), pas l’état actuel d’une rue. Je ne peux pas annoncer qu’une route est fluide ni chiffrer un retard actuel. Les signalements de l’onglet Alertes restent des témoignages non vérifiés.${source(SOURCES.traffic)}`
  }

  if (!isFreshTrafficInstant(snapshot.generated_at, now)) {
    return 'Aucune synthèse trafic récente et datée. Les anciennes informations sont écartées ; je ne peux pas confirmer l’état actuel des routes.'
  }
  const active = (row: RemoteTrafficIncident) => isFreshTrafficInstant(row.observed_at, now)
    && (row.expires_at == null || (trafficInstant(row.expires_at) ?? -Infinity) > now)
  const confirmed = snapshot.confirmed_traffic_incidents.filter(row => row.status === 'confirmed' && active(row))
  const candidates = snapshot.traffic_candidates.filter(row => ['candidate', 'unverified'].includes(row.status)
    && active(row) && (row.source_published_at == null || isFreshTrafficInstant(row.source_published_at, now)))

  if (confirmed.length) {
    return `Alertes routières confirmées dans Dakar Bus :\n${confirmed.slice(0, 5).map((incident) =>
      `• ${incident.title} — ${incident.area_label || 'secteur non précisé'} — ${formatTrafficDate(incident.observed_at)}${incident.source_url ? `\nSource : ${incident.source_url}` : ''}`
    ).join('\n')}\nCes alertes sont limitées aux incidents confirmés et non expirés dans la base.`
  }

  if (candidates.length) {
    return `Informations routières à vérifier — elles ne sont PAS des alertes confirmées :\n${candidates.slice(0, 5).map((incident) =>
      `• ${incident.title} — ${incident.area_label || 'secteur non précisé'} — ${formatTrafficDate(incident.source_published_at ?? incident.observed_at)}${incident.source_url ? `\nSource : ${incident.source_url}` : ''}`
    ).join('\n')}\nAucune alerte confirmée n’est actuellement enregistrée. Vérifiez la situation avant de partir.`
  }

  const monitoredNews = snapshot.traffic_sources.filter((item) =>
    item.status === 'partial' && isFreshTrafficInstant(item.last_checked_at, now) && /rss|news/i.test(item.source_type ?? '')
  )
  const checkedTimes = monitoredNews
    .map((item) => item.last_checked_at)
    .filter((value): value is string => Boolean(value))
    .sort()
  const latestCheck = checkedTimes.length ? checkedTimes[checkedTimes.length - 1] : undefined

  return `Aucune alerte routière confirmée ni piste de presse pertinente n’est actuellement enregistrée.${monitoredNews.length ? ` Les flux d’actualités de ${monitoredNews.map((item) => item.name).join(' et ')} sont surveillés ; dernière vérification : ${formatTrafficDate(latestCheck)}.` : ''} Cela ne garantit pas que les routes soient libres : aucun capteur de circulation en temps réel n’est encore connecté. Les indicateurs CETUD disponibles sont historiques, pas l’état actuel d’une rue.${source(SOURCES.traffic)}`
}

/** Réponses courtes par thème, avec provenance au lieu de remplir le chat d'un guide entier. */
function practicalReply(text: string): string | null {
  const brt = /\b(brt|sunubrt|b1|b2|b3)\b/.test(text)
  const ter = /\b(ter|train|senter|seter)\b/.test(text)
  const fares = /\b(tarif|tarifs|prix|coute|cout|payer|ticket|tickets|billet|billets)\b/.test(text)
  if (brt && ter) return fares ? generalFareReply() : null // pas de comparaison avec un seul réseau
  if (brt) {
    if (/\b(contact|telephone|joindre|appeler|whatsapp|reclamation)\b/.test(text)) return `SunuBRT : 818 55 55 55 (50 F l’appel), WhatsApp 76 215 15 15, serviceclient@sunubrt.sn. Service client annoncé 7j/7, 06h–23h : ce sont les heures du service client, pas celles des bus.${source(SOURCES.brtContact)}`
    if (/\b(zone|zones)\b/.test(text) && !fares) return `Le guide SunuBRT distingue trois zones :\n• Zone 1 : Papa Gueye Fall – Liberté 6.\n• Zone 2 : Khar Yalla – Croisement 22.\n• Zone 3 : Parcelles – Préfecture de Guédiawaye.${source(SOURCES.brtGuide)}`
    if (/\b(valider|validation|sortir|portique|refuse)\b/.test(text)) return `Validez votre titre à l’entrée ET à la sortie de la station BRT (check-in/check-out). Gardez-le jusqu’à la sortie. Si le titre est refusé, adressez-vous à un agent en station.${source(SOURCES.brtGuide)}`
    if (/\b(handicap|pmr|accessible|accessibilite|fauteuil)\b/.test(text)) return `Le guide SunuBRT indique que les stations et véhicules sont accessibles aux personnes à mobilité réduite. Je ne dispose pas de l’état actuel des équipements ; demandez assistance à un agent.${source(SOURCES.brtGuide)}`
    if (/\b(acheter|recharger|recharge|abonnement|carte)\b/.test(text)) return `Titres SunuBRT : guichets en station, agences de Guédiawaye, Grand Médine et Petersen, dépositaires agréés. Le guide prévoit aussi l’application et la e-boutique ; leur disponibilité actuelle n’est pas garantie, le site était en maintenance à la consultation. L’abonnement 30 jours utilise une carte nominative ; le billet sans contact ne porte pas d’abonnement.${source(SOURCES.brtGuide)}`
    if (fares || /\b(enfant|enfants|gratuit)\b/.test(text)) return `Tarifs de référence SunuBRT : 400 F CFA dans une même zone ; 500 F CFA en franchissant une ou deux limites de zones. Voyage gratuit pour les enfants accompagnés de moins de 4 ans, selon le guide. Tarifs à reconfirmer au guichet ; aucune promotion ancienne n’est appliquée.${source(SOURCES.brtGuide)}`
    if (/\bb1\b/.test(text)) return `Le guide SunuBRT décrit B1 entre Guédiawaye et Petersen, 7j/7, avec une fréquence de référence de 6 minutes et un renfort entre Grand Médine et Petersen. Ce guide ne garantit ni un départ imminent ni les modalités actuelles du renfort ; le site opérateur était en maintenance.${source(SOURCES.brtGuide)}`
    if (/\bb[23]\b/.test(text)) return 'Les pages B2/B3 de SunuBRT étaient en maintenance à la consultation. Des extraits indexés décrivent des services semi-express, mais je ne confirme pas leur service actuel à partir de ces seuls extraits. Contactez SunuBRT au 818 55 55 55.' + source(SOURCES.brtContact)
  }
  if (ter) {
    if (/\b(horaire|horaires|frequence|frequences|premier|dernier|ouvre|ferme)\b/.test(text) && !/\b(prochain|prochaine|dans combien)\b/.test(text)) {
      const ter = NETWORK_REFERENCE_DATA.ter
      const periods = ter.officialFrequencies.map(f => `${f.scope} : ${formatFrequencyPeriod(f)}`)
      // A dated document may be asked for explicitly. Keep its last departure
      // out of the normal board answer and never use it to compute a mission.
      const document = /\b(publie(?:e?s?)|archive|historique|fiche)\b/.test(text)
        ? `\nHoraires de référence — fiche opérateur consultée en octobre : premier départ annoncé à 05h35 de Diamniadio et 05h45 de Dakar, dernier à 22h05. Cette fiche documentaire n’est pas la grille actuelle des missions et ne garantit pas un dernier train aujourd’hui.${source(SOURCES.terHours)}`
        : ''
      return `Grille de référence du tableau TER :\n• ${periods.join('\n• ')}.\nLes créneaux en gare sont théoriques ; ce n’est pas un passage en temps réel. Voir la gare et le sens dans Explorer. Source de la référence : ${ter.source.sourceUrl}. Fiche opérateur : ${SOURCES.terHours}.${document}`
    }
    if (/\b(abonnement|abonnements|mensuel|hebdo|hebdomadaire)\b/.test(text)) return `Abonnements adultes TER de référence, 2e classe :\n• Mensuel : 15 000 / 30 000 / 45 000 F CFA pour 1 / 2 / 3 zones, du 1er à la fin du mois.\n• Hebdomadaire : 6 000 / 12 000 / 18 000 F CFA, du lundi au dimanche.\nCarte Sama TER nominative. Des offres jeunes et enfants existent : consultez les conditions d’âge et de zones sur la page de l’opérateur ; ce résumé ne leur applique pas automatiquement un tarif adulte.${source(SOURCES.terSubscriptions)}`
    if (/\b(enfant|enfants|gratuit)\b/.test(text)) return `Le site TER Dakar annonce la gratuité pour les enfants de moins de 5 ans. Les autres offres enfants et jeunes dépendent de l’âge et du titre choisi.${source(SOURCES.terOffers)}`
    if (fares || /\b(sama|paiement)\b/.test(text)) return `Ticket TER, aller simple de référence :\n• 2e classe : 500 F CFA (1 zone), 1 000 F CFA (2 zones), 1 500 F CFA (3 zones).\n• 1re classe : 2 500 F CFA, quelle que soit la zone.\nTicket papier QR code valable 5 jours, acheté aux guichets ou distributeurs ; espèces et monnaie mobile. Cela ne signifie pas des voyages illimités pendant 5 jours.${source(SOURCES.terFares)}`
    if (/\b(commerce|commerces|service|services|kiosque|senter)\b/.test(text)) return `SENTER indique 83 espaces commerciaux répartis sur 13 gares et haltes entre Dakar et Diamniadio, dont 58 kiosques sur les parvis. Contact : contact@senter.sn. Le site institutionnel présente aussi des chiffres de projet plus larges : je ne les transforme pas en desserte aujourd’hui confirmée vers l’AIBD.${source(SOURCES.terServices)}`
    if (/\b(aibd|aeroport|14 gares)\b/.test(text)) return `La carte et les tableaux TER vont de Dakar à AIBD via Diamniadio. Un arrêt de référence n’est pas une garantie de trajet calculable ni de service en temps réel. Les présentations SENTER mentionnent 14 gares et l’AIBD, tandis que sa page Services en gare décrit 13 gares et haltes Dakar–Diamniadio. Ces pages seules ne suffisent pas à confirmer l’ouverture et les horaires d’une extension vers l’aéroport.${source(SOURCES.terStations)}`
  }
  return null
}

function mentions(place: string, question: string): boolean {
  const name = normalizeMobility(place).replace(/^terminus /, '').replace(/\s*\(.*/, '')
  return name.length >= 4 && ` ${question} `.includes(` ${name} `)
}
function busRouteReply(question: string, networks: string[]): KnowledgeReply | null {
  const route = /\b(?:de|depuis) (.+?) (?:a|vers|jusqu a) (.+?)(?: en bus| en ddd| en aftu| en tata| avec .*)?$/.exec(question)
  if (!route) return null
  const [, from, to] = route
  // Préserver les parcours TER/BRT déjà calculables, sauf choix bus explicite.
  if (!networks.length && searchCorridorStops(from).length && searchCorridorStops(to).length) return null
  type RouteMatch = { line: BusLine; directionLabel: string; candidate: boolean }
  const findMatches = (pool: readonly BusLine[]): RouteMatch[] => pool.flatMap((line) => {
    const graphDetails = graphDirectionsFor(line)
    const sequences: Array<{ label: string; stops: string[]; candidate: boolean }> = []
    if (line.waypoints.length) {
      sequences.push({ label: 'sens publié', stops: line.waypoints, candidate: isRemoteCandidate(line) })
    }
    for (const item of graphDetails) {
      const isReturn = isReturnDirection(item.direction.direction_code, item.direction.direction_method)
      // La fiche locale reste prioritaire pour le sens aller ; le graphe complète le retour.
      if (line.waypoints.length && !isReturn) continue
      if (!item.valid || !item.stops.length) continue
      sequences.push({
        label: isReturn ? 'retour' : 'sens de référence',
        stops: item.stops,
        candidate: item.direction.status !== 'verified',
      })
    }
    if (!sequences.length) sequences.push({ label: 'terminus uniquement', stops: [line.origin, line.destination], candidate: true })
    return sequences.flatMap((sequence) => {
      const startIndex = sequence.stops.findIndex((point) => mentions(from, normalizeMobility(point)))
      const endIndex = sequence.stops.findIndex((point) => mentions(to, normalizeMobility(point)))
      return startIndex >= 0 && endIndex > startIndex
        ? [{ line, directionLabel: sequence.label, candidate: sequence.candidate }]
        : []
    })
  })
  const candidates = UNIFIED_BUS_LINES.filter((line) => (!networks.length || networks.some((network) => belongsToNetwork(line, network))) && !line.note?.startsWith('Divergence'))
  const allMatches = [
    ...findMatches(candidates),
    ...findMatches(remoteCandidateLines.filter((line) => !networks.length || networks.some((network) => belongsToNetwork(line, network)))),
  ]
  const mergedMatches = new Map<string, RouteMatch>()
  for (const match of allMatches) {
    const signature = `${routeSignature(match.line)}|${match.directionLabel}`
    const previous = mergedMatches.get(signature)
    if (!previous || match.line.waypoints.length > previous.line.waypoints.length) mergedMatches.set(signature, match)
  }
  const matched = [...mergedMatches.values()]
  if (!matched.length) return networks.length ? { text: 'Aucun parcours direct documenté dans ce sens. Une ligne peut néanmoins exister ; précisez numéro, quartier et sens. Correspondances et retour non validés.' } : null
  const candidatePrefix = allMatches.some((match) => !match.candidate) ? '' : 'Pistes candidates de la mémoire centrale (à confirmer auprès de l’opérateur).\n'
  const rows = matched.slice(0, 4).map((match) =>
    `• ${label(match.line)} — ${match.directionLabel}${match.candidate ? ' (à confirmer)' : ''}`
  )
  const sourceLinks = [...new Set(matched.slice(0, 4).map((match) => match.line.detailSourceUrl ?? match.line.sourceUrl))]
  return {
    text: `${candidatePrefix}Pistes documentaires pour ${from} → ${to} :\n${rows.join('\n')}\nÀ confirmer avant le départ : l’arrêt d’embarquement précis n’est pas garanti ; ni durée, ni prochain départ garanti ne sont fournis.${sourceLinks.map((url) => source(url)).join('')}`,
    ...(matched.length === 1 ? { lineId: key(matched[0].line) } : {}),
  }
}

export function answerMobilityKnowledge(question: string, lastLineId?: string | null, now = Date.now()): KnowledgeReply | null {
  const text = normalizeMobility(question)
  const networks = explicitNetworks(text)
  const code = /\b(?:ligne|bus|ddd|aftu|tata)\s*(?:numero\s*|n\s*)?0*(\d+[ab]?|to1)\b/.exec(text)?.[1]?.toUpperCase()
  if (code) {
    const localMatches = UNIFIED_BUS_LINES.filter((line) => line.code === code && (!networks.length || networks.some((network) => belongsToNetwork(line, network))))
    const remoteMatches = remoteCandidateLines.filter((line) => line.code === code && (!networks.length || networks.some((network) => belongsToNetwork(line, network))))
    const matches = uniqueEquivalentLines([...localMatches, ...remoteMatches])
    if (matches.length > 0) return groupedLineReply(matches, question, code)
    return { text: `La ligne ${code}${networks.length ? ` ${networks.map(networkLabel).join(' / ')}` : ''} n’est pas documentée dans ma mémoire actuelle. Cela ne prouve pas son absence du réseau. Précisez l’opérateur ou consultez son plan officiel ; je n’invente ni numéro ni parcours.` }
  }
  if (lastLineId && /^(et |ses |les horaires|les arrets|son |elle passe|le prix)/.test(text) && !networks.length && !/\b(ter|brt|train|meteo|temperature)\b/.test(text)) {
    const line = UNIFIED_BUS_LINES.find((entry) => key(entry) === lastLineId)
      ?? remoteCandidateLines.find((entry) => key(entry) === lastLineId)
    if (line) return lineReply(line, question)
  }
  if (/\b(circulation|embouteillages?|trafic|accident|travaux routiers|route fermee)\b/.test(text)) {
    return { text: trafficKnowledgeReply(now), traffic: true }
  }
  const practical = practicalReply(text)
  if (practical) return { text: practical }
  if (!/\b(ter|brt|train)\b/.test(text)) {
    const route = busRouteReply(text, networks)
    if (route) return route
  }
  if (networks.length) {
    const lines = uniqueEquivalentLines([...UNIFIED_BUS_LINES, ...remoteCandidateLines].filter((line) => networks.some((network) => belongsToNetwork(line, network))))
    if (/\b(liste|lignes|numeros)\b/.test(text)) {
      return { text: `${networks.map(networkLabel).join(' / ')} : numéros documentés dans la mémoire (pas une garantie d’exhaustivité) :\n${networks.map((network) => `${networkLabel(network)} : ${documentedCodes(lines.filter((line) => belongsToNetwork(line, network))).join(', ')}`).join('\n')}\nDemandez « itinéraire AFTU 53 » ou « ligne DDD 1 » pour le détail.${source(networks[0] === 'ddd' ? SOURCES.dddLines : SOURCES.aftuLines)}` }
    }
    if (/\b(telephone|contact|joindre|appeler)\b/.test(text)) return { text: networks.includes('ddd') ? `DDD : ${BUS_OPERATOR_CONTACTS.ddd.phone} ; info@demdikk.sn.${source(SOURCES.ddd)}` : `AFTU / TATA : ${BUS_OPERATOR_CONTACTS.aftu.phone} ; siège Zone de captage, 440–441 Dakar.${source(SOURCES.aftuLines)}` }
    if (/\b(arret|arrets|passe|dessert|ligne|aller)\b/.test(text)) {
      const serving = lines.filter((line) => [line.origin, line.destination, ...line.waypoints].some((point) => mentions(point, text)))
      if (serving.length) return { text: `Fiches mentionnant ce lieu :\n${serving.slice(0, 6).map((line) => `• ${label(line)}`).join('\n')}\nRepères textuels seulement, pas des arrêts géolocalisés. Précisez le numéro pour le parcours et ses réserves.${source(networks[0] === 'ddd' ? SOURCES.dddLines : SOURCES.aftuLines)}` }
    }
    if (/\b(presente|presentation|reseau|connaitre|connais|c est quoi)\b/.test(text)) return { text: networks.includes('ddd') ? `CETUD décrit DDD avec 38 lignes, 400 autobus et une amplitude générale 06h–21h. Ce n’est pas l’horaire de chaque ligne. ${busKnowledgeSummary()}${source(SOURCES.ddd)}` : `CETUD décrit le réseau AFTU / TATA avec 72 lignes, 2 300 bus et 14 GIE. Service de référence 06h–22h50 ; intervalle moyen partagé de 11,6 min. Les horaires individuels restent à confirmer. ${busKnowledgeSummary()}${source(SOURCES.aftu)}` }
  }
  return null
}

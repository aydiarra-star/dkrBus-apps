import { MAX_ACCESS_M } from '../domain/assumptions'
import { haversineMeters } from '../domain/corridors'
import { isValidLatLng } from '../domain/http'
import { walkingTree, walkingTreeTo } from './walking'
import { inDakar } from './geometry'
import type { Network, Outcome, Place, Query } from './model'
import { fastestRideSections, search } from './search'

export interface DakarEndpoint { snapshotId?: string; stopId?: string; landmarkId?: string; lat: number; lng: number; kind?: 'map' | 'stop'; label?: string }
export type JourneySettings = Omit<Query, 'origin' | 'destination'>

// Bound the number of per-origin graph scans on mobile. The result list is
// separately capped; this limit protects computation, not the number displayed.
const MAX_SECTION_POINTS_PER_SIDE = 12
// Keep more distinct destination-side choices visible without increasing graph scans.
const MAX_DISPLAYED_SECTIONS = 5

/** Bind an explicit selection to a reviewed vertex, never to a neighbour.
 * A reviewed entrance/path with the landmark's ID can use all its directed
 * walk links. A landmark cannot masquerade as a call. Published stops belong
 * to a different snapshot/namespace, and a GPS fix carries no vertex ID. */
export function selectedVertex(net: Network, point: DakarEndpoint): Place | undefined {
  if ((point.landmarkId && point.stopId) || (point.kind !== 'stop' && point.stopId?.startsWith('gtfs:'))) return
  const id = point.kind === 'stop' ? (point.snapshotId && point.stopId ? `gtfs:${point.snapshotId}:stop:${point.stopId}` : undefined)
    : point.landmarkId ?? (point.kind === undefined ? point.stopId : undefined)
  if (!id || (id.startsWith('landmark:') && !point.landmarkId)) return
  const vertex = net.places.get(id)
  if (!vertex || vertex.lat !== point.lat || vertex.lon !== point.lng) return
  if (point.landmarkId && (!id.startsWith('landmark:') || (vertex.kind !== 'entrance' && vertex.kind !== 'path'))) return
  return vertex
}

/** Replacing the requested journey is an explicit user action. A published
 * logical call keeps its original GTFS ID for the read API, never a synthetic
 * ref: ID or the old snapshot's index. */
export function endpointOf(p: Place, snapshotId?: string): DakarEndpoint & { label: string } {
  const base = { label: p.name, lat: p.lat, lng: p.lon }
  const prefix = `gtfs:${snapshotId}:stop:`
  if (snapshotId && p.id.startsWith(prefix)) return { ...base, kind: 'stop', snapshotId, stopId: p.id.slice(prefix.length) }
  return p.id.startsWith('landmark:') ? { ...base, kind: 'map', landmarkId: p.id } : { ...base, stopId: p.id }
}

export interface StopSection {
  tripId: string
  from: Place
  to: Place
  /** Null means the original selection is retained. Zero is still NOT a walk. */
  fromGapM: number | null
  toGapM: number | null
  /** Times apply only if already at the proposed starting point at query time. */
  boardAt: number
  arriveAt: number
  lines: string[]
  changes: number
}
export interface ConnectionReport {
  /** OD-adaptive geographic search envelope; never a walking budget. */
  radiusM: number
  candidateLimit: number
  searchLimited: boolean
  /** Nearby calls needing an unverified access/egress leg; null when candidates are already walk-connected. */
  boardingCount: number | null
  alightingCount: number | null
  sections: StopSection[]
}

interface Choice { place: Place; gapM: number | null; walkVerified?: boolean }
interface ChoiceSearch { items: Choice[]; radiusM: number; limited: boolean }
function choices(net: Network, point: DakarEndpoint, side: 'board' | 'alight', settings: JourneySettings, walkBudgetM: number, searchCeilingM: number): ChoiceSearch {
  const selected = selectedVertex(net, point)
  const keep = selected ? [{ place: selected, gapM: null }] : []
  if (selected?.kind === 'call' || selected?.kind === 'platform') return { items: keep, radiusM: walkBudgetM, limited: false }
  const location = { lat: point.lat, lon: point.lng }
  if (!inDakar(location)) return { items: [], radiusM: walkBudgetM, limited: false }
  const possible = new Set<Place>()
  for (const p of net.patterns) {
    if (settings.modes && !settings.modes.includes(p.network) && !settings.modes.includes(p.mode)) continue
    if (settings.stepFreeOnly && p.stepFree !== 'yes') continue
    // The last call of a one-way service is not a boarding point, nor its
    // first call an alighting point. A name or a route map gives neither role.
    for (let i = side === 'board' ? 0 : 1; i < p.calls.length - (side === 'board' ? 1 : 0); i++) {
      const observed = net.platforms.get(p)?.[side].get(i)
      if (!observed || !settings.stepFreeOnly || observed.stepFree === 'yes') possible.add(observed?.place ?? p.calls[i])
    }
  }
  const candidates = Array.from(possible, place => ({ place, gapM: haversineMeters(location, place) }))
    .sort((a, b) => a.gapM - b.gapM || a.place.id.localeCompare(b.place.id))

  // Expand from the walking preference toward an OD-adaptive relevance
  // envelope. The envelope is discovery only: it never changes the actual
  // walking budget and avoids presenting city-wide stops as nearby options.
  const ceilingM = Math.max(walkBudgetM, searchCeilingM)
  let searchRadiusM = Math.max(0, walkBudgetM)
  let eligibleCount = candidates.findIndex(candidate => candidate.gapM > searchRadiusM)
  if (eligibleCount < 0) eligibleCount = candidates.length
  while (eligibleCount < MAX_SECTION_POINTS_PER_SIDE && eligibleCount < candidates.length && searchRadiusM < ceilingM) {
    searchRadiusM = Math.min(ceilingM, Math.max(searchRadiusM + 1, searchRadiusM * 2))
    eligibleCount = candidates.findIndex(candidate => candidate.gapM > searchRadiusM)
    if (eligibleCount < 0) eligibleCount = candidates.length
  }
  const nearby = candidates.slice(0, Math.min(eligibleCount, MAX_SECTION_POINTS_PER_SIDE))
  const limited = candidates.length > nearby.length
  const effectiveRadiusM = nearby.length >= MAX_SECTION_POINTS_PER_SIDE
    ? Math.max(walkBudgetM, nearby[MAX_SECTION_POINTS_PER_SIDE - 1].gapM)
    : searchRadiusM

  // Keep the explicitly selected entrance/path as the door-to-door anchor,
  // but also retain nearby calls as section-only candidates. A separate
  // directed walking-tree check records whether each candidate is actually
  // reachable; its straight-line gap is never used as walking proof.
  if (selected) {
    const access = side === 'board'
      ? walkingTree(net, selected.id, walkBudgetM, settings.stepFreeOnly ?? false, 'access').distances
      : undefined
    const egress = side === 'alight'
      ? walkingTreeTo(net, selected.id, walkBudgetM, settings.stepFreeOnly ?? false, 'egress')
      : undefined
    return { items: [...keep, ...nearby.filter(candidate => candidate.place.id !== selected.id).map(candidate => ({
      ...candidate,
      walkVerified: side === 'board'
        ? Boolean(access?.has(candidate.place.id))
        : Boolean(egress?.has(candidate.place.id)),
    }))], radiusM: effectiveRadiusM, limited }
  }
  return { items: nearby, radiusM: effectiveRadiusM, limited }
}

/** A distinct question from door-to-door routing: which journeys could be
 * taken BETWEEN nearby stops? Check every eligible pair with the real dated
 * multimodal search, including its transfer and accessibility constraints.
 * The spatial filter is only a lower bound, never an access/egress leg. */
export function compareStopSections(net: Network, from: DakarEndpoint, to: DakarEndpoint, settings: JourneySettings, destinationAlternativesOnly = false): ConnectionReport {
  const walkBudgetM = settings.maxWalkPerLegM ?? MAX_ACCESS_M
  const directDistanceM = haversineMeters({ lat: from.lat, lon: from.lng }, { lat: to.lat, lon: to.lng })
  // The search envelope scales with both the user's walk setting and the OD
  // distance: at least 300 m, no more than 3× the walk budget, and otherwise
  // 20% of the straight-line trip length. It is not a walking allowance.
  const searchCeilingM = Number.isFinite(directDistanceM)
    ? Math.max(walkBudgetM, Math.max(300, Math.min(walkBudgetM * 3, directDistanceM * 0.2)))
    : walkBudgetM
  const starts = choices(net, from, 'board', settings, walkBudgetM, searchCeilingM)
  const ends = choices(net, to, 'alight', settings, walkBudgetM, searchCeilingM)
  const radiusM = Math.max(starts.radiusM, ends.radiusM)
  const selectedOrigin = selectedVertex(net, from)
  const selectedDestination = selectedVertex(net, to)
  // A named entrance/path is not a service stop. Section-only results must
  // begin and end at actual eligible calls/platforms, never at the landmark.
  const startChoices = selectedOrigin?.kind === 'entrance' || selectedOrigin?.kind === 'path'
    ? starts.items.filter(choice => choice.gapM !== null) : starts.items
  const endChoices = destinationAlternativesOnly || selectedDestination?.kind === 'entrance' || selectedDestination?.kind === 'path'
    ? ends.items.filter(choice => choice.gapM !== null) : ends.items
  if (startChoices.length === 1 && endChoices.length === 1 && startChoices[0]?.gapM === null && endChoices[0]?.gapM === null) {
    return { radiusM, candidateLimit: MAX_SECTION_POINTS_PER_SIDE, searchLimited: starts.limited || ends.limited, boardingCount: null, alightingCount: null, sections: [] }
  }
  const sections: StopSection[] = []
  const endById = new Map(endChoices.map(b => [b.place.id, b]))
  const targets = new Set(endById.keys())
  for (const a of startChoices) for (const [id, trip] of fastestRideSections(net, a.place, targets, settings)) {
    const b = endById.get(id)!
    const rides = trip.legs.flatMap(l => l.kind === 'ride' ? [l] : [])
    sections.push({ tripId: trip.id, from: a.place, to: b.place, fromGapM: a.gapM, toGapM: b.gapM,
      boardAt: rides[0].start, arriveAt: trip.end, lines: rides.map(l => l.mode === 'aftu' || l.mode === 'tata' ? `${l.mode.toUpperCase()} ${l.lineName}` : l.lineName), changes: trip.changes })
  }
  const destinationGap = (s: StopSection) => s.toGapM ?? 0
  const totalGap = (s: StopSection) => (s.fromGapM ?? 0) + destinationGap(s)
  // The destination is the user's goal: rank its closest usable calls first,
  // then retain the existing geographic/arrival/change tie-breakers.
  sections.sort((a, b) => destinationGap(a) - destinationGap(b) || totalGap(a) - totalGap(b) || a.arriveAt - b.arriveAt || a.changes - b.changes || a.from.id.localeCompare(b.from.id) || a.to.id.localeCompare(b.to.id))
  // Count only nearby calls whose directed access/egress is not verified.
  // Null means the selected point or all nearby candidates are walk-connected;
  // zero means no eligible service call was found.
  const countCandidates = (items: Choice[]) => {
    const candidates = items.filter(item => item.gapM !== null && !item.walkVerified).length
    return candidates || (items.some(item => item.gapM === null || item.walkVerified) ? null : 0)
  }
  // Bound the displayed sections after evaluating the eligible nearby stops.
  return { radiusM, candidateLimit: MAX_SECTION_POINTS_PER_SIDE, searchLimited: starts.limited || ends.limited,
    boardingCount: countCandidates(starts.items), alightingCount: countCandidates(ends.items), sections: sections.slice(0, MAX_DISPLAYED_SECTIONS) }
}

export type PlaceJourneyOutcome = (Extract<Outcome, { ok: true }> & { connections?: ConnectionReport }) | (Extract<Outcome, { ok: false }> & { connections?: ConnectionReport })

/** Whole-journey search takes precedence. Separate stop-to-stop alternatives
 * may enrich either a successful journey or a refusal, but never certify a walk. */
export function planPlaceJourney(net: Network, from: DakarEndpoint, to: DakarEndpoint, settings: JourneySettings): PlaceJourneyOutcome {
  if (!isValidLatLng(from.lat, from.lng) || !isValidLatLng(to.lat, to.lng)) return { ok: false, code: 'INVALID_QUERY', message: 'Coordonnées de départ ou de destination invalides.' }
  if (from.lat === to.lat && from.lng === to.lng && from.stopId === to.stopId && from.landmarkId === to.landmarkId &&
      from.kind === to.kind && from.snapshotId === to.snapshotId) {
    return { ok: false, code: 'SAME_PLACE', message: 'Le départ et la destination sont identiques.' }
  }
  const origin = selectedVertex(net, from), destination = selectedVertex(net, to)
  const result = search(net, { ...settings, origin: origin?.id ?? '', destination: destination?.id ?? '' })
  const isWalkPoint = (p?: Place) => p?.kind === 'entrance' || p?.kind === 'path'
  if (result.ok) {
    // A successful door-to-door route must not hide distinct stop-to-stop
    // options closer to the destination. These remain separate from the
    // verified journey and carry no inferred access/egress walk.
    const connections = compareStopSections(net, from, to, settings, true)
    return connections.sections.length ? { ...result, connections } : result
  }
  if (!(result.code === 'UNVERIFIED_ACCESS' || (result.code === 'NO_PATH' && (isWalkPoint(origin) || isWalkPoint(destination))))) return result
  const connections = compareStopSections(net, from, to, settings)
  if (connections.boardingCount === null && connections.alightingCount === null) return result
  const name = (p: DakarEndpoint) => p.label || `${p.lat.toFixed(4)}, ${p.lng.toFixed(4)}`
  const gaps = [connections.boardingCount !== null && `Accès à pied non vérifié entre ${name(from)} et un arrêt de montée.`,
    connections.alightingCount !== null && `Marche finale non vérifiée entre un arrêt de descente et ${name(to)}.`].filter(Boolean)
  return { ok: false, code: 'UNVERIFIED_ACCESS', message: gaps.join(' '), connections }
}

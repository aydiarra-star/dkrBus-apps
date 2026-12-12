/**
 * Détection des mobilités de référence autour d’une position GPS.
 *
 * Seuls les arrêts accessibles en 15 minutes de marche maximum sont retenus.
 * La distance à vol d'oiseau est convertie avec les hypothèses communes du
 * calculateur. Aucune position de véhicule n'est inventée ; AFTU et TATA sont
 * regroupés sous un même identifiant de réseau.
 */

import {
  AFTU_STOPS,
  BRT_STOPS,
  DDD_STOPS,
  TATA_STOPS,
  TER_STOPS,
  haversineMeters,
  linesServingStop,
  type CorridorNetworkId,
  type CorridorStop,
} from './corridors'
import { MOBILITY_IDS, mobilityFromStopId, type MobilityId } from './mobilityColors'
import { CROW_FLIES_TO_WALK_FACTOR, MAX_ACCESS_M, WALK_SPEED_MPM } from './assumptions'

/** Limite utilisateur : 15 minutes de marche maximum. */
export const NEARBY_WALK_LIMIT_MINUTES = 15
export const NEARBY_MOBILITY_RADIUS_M = Math.floor(MAX_ACCESS_M / CROW_FLIES_TO_WALK_FACTOR)

export function walkingMinutesFromDistance(distanceM: number): number | null {
  if (!Number.isFinite(distanceM) || distanceM < 0) return null
  return Math.ceil((distanceM * CROW_FLIES_TO_WALK_FACTOR) / WALK_SPEED_MPM)
}

export function isWithinWalkingLimit(distanceM: number): boolean {
  const minutes = walkingMinutesFromDistance(distanceM)
  return minutes !== null && minutes <= NEARBY_WALK_LIMIT_MINUTES
}

/** Ordre d’affichage demandé : TER, BRT, DDD, puis AFTU / TATA. */
export const NEARBY_MOBILITY_ORDER = ['ter', 'brt', 'ddd', 'aftu_tata'] as const satisfies readonly MobilityId[]

export const NEARBY_MOBILITY_KIND: Record<CorridorNetworkId, string> = {
  ter: 'Arrêts TER',
  brt: 'Stations BRT',
  ddd: 'Bus DDD',
  aftu_tata: 'Arrêts AFTU / TATA',
}

const STOPS_BY_NETWORK: Record<CorridorNetworkId, readonly CorridorStop[]> = {
  ter: TER_STOPS,
  brt: BRT_STOPS,
  ddd: DDD_STOPS,
  aftu_tata: [...AFTU_STOPS, ...TATA_STOPS],
}

export interface NearbyMobilityHit {
  stop: CorridorStop
  network: CorridorNetworkId
  distanceM: number
  /** Temps de marche estimé avec les hypothèses communes du calculateur. */
  walkMinutes: number
  /** Sigles des lignes de référence qui desservent l’arrêt. Vide si aucune n’est déclarée. */
  lineNames: readonly string[]
}

export interface NearbyMobilityGroup {
  network: CorridorNetworkId
  hits: readonly NearbyMobilityHit[]
}

function isFinitePoint(point: { lat: number; lon: number }): boolean {
  return Number.isFinite(point.lat) && Number.isFinite(point.lon)
    && Math.abs(point.lat) <= 90 && Math.abs(point.lon) <= 180
}

/** Arrêts de référence dans le rayon, du plus proche au plus loin. */
export function detectNearbyMobilities(
  point: { lat: number; lon: number },
  radiusM = NEARBY_MOBILITY_RADIUS_M,
): NearbyMobilityHit[] {
  if (!isFinitePoint(point) || !Number.isFinite(radiusM) || radiusM < 0) return []
  const hits: NearbyMobilityHit[] = []
  for (const network of NEARBY_MOBILITY_ORDER) {
    for (const stop of STOPS_BY_NETWORK[network]) {
      if (mobilityFromStopId(stop.id) !== network) continue
      const distanceM = haversineMeters(point, stop)
      const walkMinutes = walkingMinutesFromDistance(distanceM)
      if (distanceM > radiusM || walkMinutes === null || walkMinutes > NEARBY_WALK_LIMIT_MINUTES) continue
      hits.push({
        stop,
        network,
        distanceM,
        walkMinutes,
        lineNames: linesServingStop(stop.id).map((line) => line.shortName),
      })
    }
  }
  hits.sort((a, b) => a.distanceM - b.distanceM || a.stop.name.localeCompare(b.stop.name, 'fr'))
  const uniqueHits: NearbyMobilityHit[] = []
  for (const hit of hits) {
    const normalizedName = hit.stop.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
    const duplicateIndex = uniqueHits.findIndex((candidate) => {
      const candidateName = candidate.stop.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
      return candidate.network === hit.network && candidateName === normalizedName && haversineMeters(candidate.stop, hit.stop) <= 150
    })
    if (duplicateIndex < 0) uniqueHits.push(hit)
    else if (hit.lineNames.length > uniqueHits[duplicateIndex].lineNames.length) uniqueHits[duplicateIndex] = hit
  }
  return uniqueHits
}

/** Regroupe les détections dans l’ordre des quatre mobilités, sans groupe vide. */
export function groupNearbyMobilities(hits: readonly NearbyMobilityHit[]): NearbyMobilityGroup[] {
  const byNetwork = new Map<CorridorNetworkId, NearbyMobilityHit[]>()
  for (const hit of hits) {
    const list = byNetwork.get(hit.network)
    if (list) list.push(hit)
    else byNetwork.set(hit.network, [hit])
  }
  return NEARBY_MOBILITY_ORDER
    .filter((network) => byNetwork.has(network))
    .map((network) => ({ network, hits: byNetwork.get(network) ?? [] }))
}

export function absentNearbyNetworks(groups: readonly NearbyMobilityGroup[]): CorridorNetworkId[] {
  const present = new Set(groups.map((group) => group.network))
  return NEARBY_MOBILITY_ORDER.filter((network) => !present.has(network))
}

/** Phrase unique pour les réseaux sans arrêt dans le rayon. `null` si les quatre sont là. */
export function absentNearbyLabel(networks: readonly CorridorNetworkId[]): string | null {
  if (networks.length === 0) return null
  const labels = networks.map((id) => NEARBY_MOBILITY_KIND[id].replace(/^Arrêts |^Stations |^Bus /, ''))
  const joined = labels.length === 1
    ? labels[0]
    : `${labels.slice(0, -1).join(', ')} ni ${labels[labels.length - 1]}`
  return `Aucun arrêt ${joined} à 15 min à pied maximum.`
}

/** Garde-fou : les quatre identifiants de mobilité restent ceux du catalogue. */
export function nearbyMobilityCatalogCoversAllNetworks(): boolean {
  return MOBILITY_IDS.every((id) => NEARBY_MOBILITY_ORDER.includes(id))
}

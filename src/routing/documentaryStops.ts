import type { RemoteMobilityGraph } from '../domain/mobilityKnowledge'
import { GROUP_DOCUMENTARY, type StopOption } from '../domain/stops'
import type { NetworkId } from '../domain/network'

export const DOCUMENTARY_STOP_LIMIT = 5000

const NETWORK_IDS: Record<string, NetworkId> = {
  ddd: 'ddd', aftu: 'aftu_tata', tata: 'aftu_tata', aftu_tata: 'aftu_tata', ter: 'ter', brt: 'brt',
}

/** Bounded exact-ID index. Documentary stops deliberately carry no coordinates. */
export function buildDocumentaryStopOptions(
  graph: Pick<RemoteMobilityGraph, 'reference_stops' | 'stop_network_memberships'>,
): StopOption[] {
  const memberships = new Map(graph.stop_network_memberships.map((row) => [row.stop_id, row]))
  return graph.reference_stops.slice(0, DOCUMENTARY_STOP_LIMIT).map((stop) => {
    const membership = memberships.get(stop.id)
    const networkIds = [...new Set((membership?.network_codes ?? []).map((code) => NETWORK_IDS[code]).filter((id): id is NetworkId => Boolean(id)))]
    const networkId = networkIds.length === 1 ? networkIds[0] : null
    const lineCodes = membership?.line_codes ?? []
    const networkLabel = networkIds.length > 0 ? networkIds.map((id) => id === 'aftu_tata' ? 'AFTU / TATA' : id.toUpperCase()).join(' / ') : 'Réseau à confirmer'
    return {
      value: `documentary:${stop.id}`, kind: 'documentary', label: stop.canonical_name,
      group: GROUP_DOCUMENTARY,
      hint: `Arrêt documentaire · ${networkLabel} · position/quai à confirmer`,
      selectable: true, networkId, stopId: stop.id, lat: null, lon: null,
      keywords: [...(stop.aliases ?? []), ...lineCodes],
    }
  })
}

/** Exact IDs are authoritative; stale IDs never fall back to a display name. */
export function resolveDocumentaryStopId(
  graph: Pick<RemoteMobilityGraph, 'reference_stops'>,
  endpoint: { stopId?: string; label?: string },
): { stopId: string } | { name: string } | null {
  if (endpoint.stopId) {
    return graph.reference_stops.some((stop) => stop.id === endpoint.stopId) ? { stopId: endpoint.stopId } : null
  }
  const label = endpoint.label?.trim()
  if (!label || /^(ma position|point choisi sur la carte|point de départ|destination)$/i.test(label)) return null
  return { name: label }
}

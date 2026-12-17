import type { RemoteMobilityGraph } from '../domain/mobilityKnowledge'

/** Resolve only stable documentary IDs; a stale ID never falls back to its label. */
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

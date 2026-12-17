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

/**
 * Geographic reference IDs may belong to a different catalogue namespace.
 * Map/GPS points are never promoted by name; documentary IDs remain exact.
 */
export function resolveCandidateEndpoint(
  graph: Pick<RemoteMobilityGraph, 'reference_stops'>,
  endpoint: { kind?: string; stopId?: string; label?: string },
): { stopId: string } | { name: string } | null {
  if (endpoint.kind === 'map') return null
  if (endpoint.kind === 'documentary') return resolveDocumentaryStopId(graph, endpoint)
  if (endpoint.kind === 'reference' || endpoint.kind === 'published') {
    if (endpoint.stopId && graph.reference_stops.some((stop) => stop.id === endpoint.stopId)) return { stopId: endpoint.stopId }
    return resolveDocumentaryStopId(graph, { label: endpoint.label })
  }
  if (endpoint.stopId) return resolveDocumentaryStopId(graph, endpoint)
  return resolveDocumentaryStopId(graph, { label: endpoint.label })
}

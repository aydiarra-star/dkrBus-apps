import type { RemoteMobilityGraph } from './mobilityKnowledge'

type Direction = RemoteMobilityGraph['directions'][number]

export interface DocumentaryDirection {
  direction: Direction
  isReturn: boolean
  valid: boolean
  stops: string[]
  stopIds: string[]
}

/**
 * Builds a per-snapshot index of independently documented, contiguous stop
 * sequences. Invalid rows are rejected as a whole: missing labels are never
 * filtered out because doing so could join two non-adjacent calls.
 */
const indexes = new WeakMap<RemoteMobilityGraph, Map<string, DocumentaryDirection[]>>()

export function documentaryDirections(
  graph: RemoteMobilityGraph,
  lineId: string,
): readonly DocumentaryDirection[] {
  let index = indexes.get(graph)
  if (!index) {
    index = new Map<string, DocumentaryDirection[]>()
    const references = new Map(graph.reference_stops.map((stop) => [stop.id, stop.canonical_name]))
    const rowsByDirection = new Map<string, RemoteMobilityGraph['ordered_line_stops']>()

    for (const row of graph.ordered_line_stops) {
      const group = rowsByDirection.get(row.direction_id) ?? []
      group.push(row)
      rowsByDirection.set(row.direction_id, group)
    }

    for (const direction of graph.directions) {
      const ordered = [...(rowsByDirection.get(direction.id) ?? [])]
        .sort((a, b) => a.stop_sequence - b.stop_sequence)
      const isReturn = /return|inbound|retour|reverse/i.test(direction.direction_code)
      const independentlyDocumented = direction.direction_method === 'source_documented'
        && !/reverse|derived/i.test(direction.direction_method ?? '')
        && !/reverse|derived/i.test(direction.direction_code)
      const names = ordered.map((row) => {
        if (!row.stop_id || (row.stop && row.stop.id !== row.stop_id)) return null
        const name = row.stop?.canonical_name ?? references.get(row.stop_id)
        return typeof name === 'string' && name.trim() ? name.trim() : null
      })
      const valid = independentlyDocumented
        && (direction.status === 'candidate' || direction.status === 'verified')
        && ordered.length >= 2
        && ordered.every((row, position) =>
          Number.isSafeInteger(row.stop_sequence)
          && row.stop_sequence >= 1
          && row.stop_sequence === ordered[0].stop_sequence + position,
        )
        && names.every((name): name is string => name !== null)

      const entry: DocumentaryDirection = {
        direction,
        isReturn,
        valid,
        stops: valid ? names : [],
        stopIds: valid ? ordered.map((row) => row.stop_id) : [],
      }
      const group = index.get(direction.line_id) ?? []
      group.push(entry)
      index.set(direction.line_id, group)
    }

    indexes.set(graph, index)
  }

  return index.get(lineId) ?? []
}

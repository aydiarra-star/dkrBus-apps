import type { RemoteMobilityGraph as Graph } from './mobilityKnowledge'

type Direction = Graph['directions'][number]
interface Sequence {
  direction: Direction
  isReturn: boolean
  stops: string[]
  stopIds: string[]
  valid: boolean
}

/** Read-only, per snapshot. The same gate protects the cached candidate
 * catalogue, stop lists, route hints, frequencies and transfer references. */
const indexes = new WeakMap<Graph, Map<string, Sequence[]>>()
export function documentaryDirections(graph: Graph, lineId: string): readonly Sequence[] {
  let index = indexes.get(graph)
  if (!index) {
    index = new Map<string, Sequence[]>()
    const references = new Map(graph.reference_stops.map(stop => [stop.id, stop.canonical_name]))
    const rows = new Map<string, Graph['ordered_line_stops']>()
    for (const row of graph.ordered_line_stops) {
      const group = rows.get(row.direction_id) ?? []
      group.push(row)
      rows.set(row.direction_id, group)
    }
    for (const d of graph.directions) {
      const ordered = (rows.get(d.id) ?? []).sort((a, b) => a.stop_sequence - b.stop_sequence)
      const isReturn = /return|inbound|retour|reverse/i.test(d.direction_code)
      const independent = d.direction_method === 'source_documented' && !/reverse|derived/i.test(d.direction_code)
      // An exact reversal is not independent evidence. Also refuse hidden gaps:
      // filtering away a missing label would join two non-consecutive calls.
      const valid = independent && ['candidate', 'verified'].includes(d.status) && ordered.length >= 2
        && ordered.every((r, i) => r.stop_id && (!r.stop || r.stop.id === r.stop_id)
          && Number.isSafeInteger(r.stop_sequence) && r.stop_sequence >= 0
          && r.stop_sequence === ordered[0].stop_sequence + i
          && (r.stop?.canonical_name ?? references.get(r.stop_id))?.trim())
      const sequence = {
        direction: d, isReturn, valid,
        stops: valid ? ordered.map(r => (r.stop?.canonical_name ?? references.get(r.stop_id))!.trim()) : [],
        stopIds: valid ? ordered.map(r => r.stop_id) : [],
      }
      const group = index.get(d.line_id) ?? []
      group.push(sequence)
      index.set(d.line_id, group)
    }
    indexes.set(graph, index)
  }
  return index.get(lineId) ?? []
}

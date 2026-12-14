import type { RemoteMobilityGraph } from './mobilityKnowledge'

type Direction = RemoteMobilityGraph['directions'][number]

export interface DocumentaryDirection {
  direction: Direction
  isReturn: boolean
  valid: boolean
  stops: string[]
  stopIds: string[]
  /** Segments connus, séparés dès qu'un rang ou une identité manque. */
  segments: Array<{ stops: string[]; stopIds: string[]; firstSequence: number; lastSequence: number }>
  missingSequences: number[]
  calculable: boolean
}

/**
 * Builds a per-snapshot index of independently documented, contiguous stop
 * sequences. A strict valid sequence remains distinct from partial candidate
 * segments: gaps and identity conflicts split segments and are never bridged.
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
      const rankCounts = new Map<number, number>()
      for (const row of ordered) rankCounts.set(row.stop_sequence, (rankCounts.get(row.stop_sequence) ?? 0) + 1)
      const resolved = ordered.map((row) => {
        if (rankCounts.get(row.stop_sequence) !== 1) return null
        if (!row.stop_id || (row.stop && row.stop.id !== row.stop_id)) return null
        const name = row.stop?.canonical_name ?? references.get(row.stop_id)
        return typeof name === 'string' && name.trim()
          ? { name: name.trim(), stopId: row.stop_id, sequence: row.stop_sequence }
          : null
      })
      const contiguous = ordered.length >= 2
        && ordered[0].stop_sequence === 1
        && ordered.every((row, position) =>
          Number.isSafeInteger(row.stop_sequence)
          && row.stop_sequence >= 1
          && row.stop_sequence === position + 1,
        )
      const valid = independentlyDocumented
        && (direction.status === 'candidate' || direction.status === 'verified')
        && ordered.length >= 2
        && contiguous
        && resolved.every((item) => item !== null)

      // Keep every known call, but start a new segment at each missing identity
      // or sequence gap. Never join stops across an unknown call.
      const segments: DocumentaryDirection['segments'] = []
      let current: DocumentaryDirection['segments'][number] | null = null
      for (let position = 0; position < ordered.length; position += 1) {
        const row = ordered[position]
        const item = resolved[position]
        const previous = position > 0 ? ordered[position - 1] : null
        const adjacent = previous !== null && row.stop_sequence === previous.stop_sequence + 1
        if (!item) {
          current = null
          continue
        }
        if (!current || !adjacent) {
          current = {
            stops: [],
            stopIds: [],
            firstSequence: row.stop_sequence,
            lastSequence: row.stop_sequence,
          }
          segments.push(current)
        }
        current.stops.push(item.name)
        current.stopIds.push(item.stopId)
        current.lastSequence = row.stop_sequence
      }
      const presentSequences = new Set(ordered.map((row) => row.stop_sequence))
      const invalidSequences = new Set(ordered.flatMap((row, position) => resolved[position] ? [] : [row.stop_sequence]))
      const firstSequence = 1
      const lastSequence = ordered.length ? Math.max(...ordered.map((row) => row.stop_sequence)) : 0
      const missingSequences = Array.from(
        { length: Math.max(0, lastSequence - firstSequence + 1) },
        (_, index) => firstSequence + index,
      ).filter((sequence) => !presentSequences.has(sequence) || invalidSequences.has(sequence))
      const reverseCandidate = isReturn && (
        /reverse|derived/i.test(direction.direction_method ?? '')
        || /reverse|derived/i.test(direction.direction_code)
      )
      const candidateSegments = reverseCandidate
        ? [...segments].reverse().map((segment) => ({
          ...segment,
          stops: [...segment.stops].reverse(),
          stopIds: [...segment.stopIds].reverse(),
        }))
        : segments
      const calculable = candidateSegments.some((segment) => segment.stopIds.length >= 2)

      const entry: DocumentaryDirection = {
        direction,
        isReturn,
        valid,
        calculable,
        segments: candidateSegments,
        missingSequences,
        stops: valid ? segments[0]?.stops ?? [] : [],
        stopIds: valid ? segments[0]?.stopIds ?? [] : [],
      }
      const group = index.get(direction.line_id) ?? []
      group.push(entry)
      index.set(direction.line_id, group)
    }

    indexes.set(graph, index)
  }

  return index.get(lineId) ?? []
}

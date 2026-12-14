import type { RemoteMobilityGraph } from './mobilityKnowledge'

type Direction = RemoteMobilityGraph['directions'][number]

export type DocumentaryIssue =
  | 'sequence_gap'
  | 'duplicate_sequence'
  | 'unknown_stop_reference'
  | 'missing_stop_label'
  | 'nested_stop_identity_mismatch'
  | 'reverse_derived'
  | 'not_source_documented'
  | 'unsupported_status'
  | 'too_few_stops'

export interface DocumentaryDirection {
  direction: Direction
  isReturn: boolean
  /** valid means independently documented and structurally complete. */
  valid: boolean
  /** All individually named calls, not proof that adjacent calls are connected. */
  stops: string[]
  stopIds: string[]
  /** Only contiguous, named fragments. Never join across a gap or unknown call. */
  segments: Array<{ stops: string[]; stopIds: string[]; firstSequence: number; lastSequence: number }>
  issues: DocumentaryIssue[]
}

/**
 * Indexes documented direction claims without discarding useful partial evidence.
 * Invalid directions remain candidates, but their known calls are split into
 * contiguous segments so a missing rank/name is never silently bridged.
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
      const issues: DocumentaryIssue[] = []
      if (!independentlyDocumented) issues.push(/reverse|derived/i.test(direction.direction_method ?? direction.direction_code)
        ? 'reverse_derived' : 'not_source_documented')
      if (direction.status !== 'candidate' && direction.status !== 'verified') issues.push('unsupported_status')
      if (ordered.length < 2) issues.push('too_few_stops')
      if (ordered.length && ordered[0].stop_sequence !== 1) issues.push('sequence_gap')

      const segments: DocumentaryDirection['segments'] = []
      let segment: DocumentaryDirection['segments'][number] | null = null
      let previousSequence: number | undefined
      const stopIds: string[] = []
      const stops: string[] = []
      const sequenceCounts = new Map<number, number>()
      for (const row of ordered) {
        sequenceCounts.set(row.stop_sequence, (sequenceCounts.get(row.stop_sequence) ?? 0) + 1)
      }
      for (const row of ordered) {
        stopIds.push(row.stop_id)
        const duplicateRank = (sequenceCounts.get(row.stop_sequence) ?? 0) > 1
        if (duplicateRank) issues.push('duplicate_sequence')
        if (previousSequence !== undefined && row.stop_sequence !== previousSequence + 1) {
          if (row.stop_sequence !== previousSequence) issues.push('sequence_gap')
          if (segment) segments.push(segment)
          segment = null
        }
        const nestedMismatch = row.stop != null && row.stop.id !== row.stop_id
        const name = nestedMismatch ? references.get(row.stop_id) : (row.stop?.canonical_name ?? references.get(row.stop_id))
        const unknownReference = !references.has(row.stop_id)
        if (unknownReference) issues.push('unknown_stop_reference')
        if (nestedMismatch) issues.push('nested_stop_identity_mismatch')
        if (typeof name === 'string' && name.trim()) {
          const clean = name.trim()
          stops.push(clean)
          if (duplicateRank || unknownReference) {
            if (segment) segments.push(segment)
            segment = null
            segments.push({ stops: [clean], stopIds: [row.stop_id], firstSequence: row.stop_sequence, lastSequence: row.stop_sequence })
          } else {
            if (!segment) segment = { stops: [], stopIds: [], firstSequence: row.stop_sequence, lastSequence: row.stop_sequence }
            segment.stops.push(clean)
            segment.stopIds.push(row.stop_id)
            segment.lastSequence = row.stop_sequence
          }
        } else {
          issues.push('missing_stop_label')
          if (segment) segments.push(segment)
          segment = null
        }
        previousSequence = row.stop_sequence
      }
      if (segment) segments.push(segment)
      const uniqueIssues = [...new Set(issues)]
      const valid = uniqueIssues.length === 0
      const entry: DocumentaryDirection = {
        direction,
        isReturn,
        valid,
        stops,
        stopIds,
        segments,
        issues: uniqueIssues,
      }
      const group = index.get(direction.line_id) ?? []
      group.push(entry)
      index.set(direction.line_id, group)
    }

    indexes.set(graph, index)
  }

  return index.get(lineId) ?? []
}

import { describe, expect, it, vi } from 'vitest'

const graphMocks = vi.hoisted(() => ({
  hydrate: vi.fn(async () => null),
  refresh: vi.fn(async () => ({ ok: true, complete: true, unavailableNetworks: [], networks: 3, lines: 0, directions: 0, stops: 0, graph: {
    generated_at: '2026-12-18T00:00:00Z', graph_only: true, networks: [], lines: [], directions: [],
    ordered_line_stops: [], reference_stops: [], stop_network_memberships: [], service_patterns: [],
    transfers: [], data_assertions: [], mobility_sources: [],
  }, candidateLines: [] })),
  setGraph: vi.fn(),
  setCandidates: vi.fn(),
}))

vi.mock('./supabaseGraph', () => ({
  hydrateSupabaseGraphFromCache: graphMocks.hydrate,
  refreshSupabaseGraph: graphMocks.refresh,
}))

vi.mock('./mobilityKnowledge', () => ({
  BUS_LINES: [],
  setRemoteMobilityGraph: graphMocks.setGraph,
  setRemoteCandidateLines: graphMocks.setCandidates,
}))

import { ensureMobilityGraphLoaded } from './lazyMobilityGraph'

describe('lazy mobility graph', () => {
  it('hydrates and refreshes the remote graph once per session', async () => {
    const statuses = await Promise.all([ensureMobilityGraphLoaded(), ensureMobilityGraphLoaded()])
    expect(statuses.every((status) => status.complete)).toBe(true)
    expect(graphMocks.hydrate).toHaveBeenCalledTimes(1)
    expect(graphMocks.refresh).toHaveBeenCalledTimes(1)
    expect(graphMocks.setGraph).toHaveBeenCalledTimes(1)
    const loadedGraph = graphMocks.setGraph.mock.calls[0][0] as {
      lines: Array<{ id: string; code: string; status: string }>
      directions: Array<{ id: string; line_id: string; direction_code: string }>
      ordered_line_stops: Array<{ direction_id: string }>
    }
    const sahmComico = loadedGraph.lines.find((line: { code: string }) => line.code === 'SAHM–COMICO · numéro à confirmer')
    expect(sahmComico).toMatchObject({ code: 'SAHM–COMICO · numéro à confirmer', status: 'candidate' })
    expect(loadedGraph.lines.some((line: { code: string }) => line.code === '58')).toBe(false)
    const sahmComicoDirection = loadedGraph.directions.find((direction: { line_id: string; direction_code: string }) =>
      direction.line_id === sahmComico!.id && direction.direction_code.includes('SAHM'))
    expect(loadedGraph.ordered_line_stops.filter((call: { direction_id: string }) =>
      call.direction_id === sahmComicoDirection!.id)).toHaveLength(49)
    expect(graphMocks.setCandidates).toHaveBeenCalledTimes(1)
  })
})

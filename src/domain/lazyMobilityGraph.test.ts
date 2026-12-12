import { describe, expect, it, vi } from 'vitest'

const graphMocks = vi.hoisted(() => ({
  hydrate: vi.fn(async () => true),
  refresh: vi.fn(async () => ({ ok: true, networks: 3, lines: 0, directions: 0, stops: 0 })),
}))

vi.mock('./supabaseGraph', () => ({
  hydrateSupabaseGraphFromCache: graphMocks.hydrate,
  refreshSupabaseGraph: graphMocks.refresh,
}))

import { ensureMobilityGraphLoaded } from './lazyMobilityGraph'

describe('lazy mobility graph', () => {
  it('hydrates and refreshes the remote graph once per session', async () => {
    await Promise.all([ensureMobilityGraphLoaded(), ensureMobilityGraphLoaded()])
    expect(graphMocks.hydrate).toHaveBeenCalledTimes(1)
    expect(graphMocks.refresh).toHaveBeenCalledTimes(1)
  })
})

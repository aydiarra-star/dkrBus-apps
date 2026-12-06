// @vitest-environment jsdom
import { act, cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { PassBiNetworkCountdown } from './PassBiCountdownBoard'

afterEach(() => { cleanup(); vi.unstubAllGlobals() })

describe('affichage compact DDD/AFTU', () => {
  it('reprend le compteur TER/BRT : un prochain départ, les deux arcs verts et le temps restant', async () => {
    const now = Date.parse('2026-12-06T12:00:00Z')
    const weekdays = Array.from({ length: 7 }, () => []) as [number, string, string, string][][]
    weekdays[6] = [[12 * 3600 + 15 * 60, '73', 'Thiaroye', 'route-73']]
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ network: 'DDD', calendar_mode: 'ROLLING', time_semantics: 'SCHEDULED_ONLY', weekdays }),
    }))
    const { container } = render(<PassBiNetworkCountdown network="DDD" now={now} />)
    await act(async () => { await Promise.resolve(); await Promise.resolve() })
    const board = container.querySelector('.network-summary-passage')!
    expect(board.getAttribute('role')).toBe('timer')
    expect(board.querySelector('.station-board-double-apostrophe')).not.toBeNull()
    expect(board.querySelector('strong')?.textContent).toBe('15 min')
    expect(board.querySelector('.passage-remaining')?.textContent).toBe('15:00')
    expect(board.querySelectorAll('.network-summary-line')).toHaveLength(0)
  })
})

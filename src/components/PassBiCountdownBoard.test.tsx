// @vitest-environment jsdom
import { act, cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { PassBiNetworkCountdown } from './PassBiCountdownBoard'

afterEach(() => { cleanup(); vi.unstubAllGlobals() })

describe.each(['DDD', 'AFTU'] as const)('affichage compact %s', network => {
  it('conserve une seule affiche fixe avec le prochain compte à rebours, les arcs verts et mm:ss', async () => {
    const now = Date.parse('2026-12-06T12:00:00Z')
    const weekdays = Array.from({ length: 7 }, () => []) as [number, string, string, string][][]
    weekdays[6] = [
      [12 * 3600 + 15 * 60, '16B', 'Gare Palais', 'route-16b'],
      [12 * 3600 + 15 * 60, '73', 'Station Ciel Oil', 'route-73'],
      [12 * 3600 + 25 * 60, '85', 'Liberté 5', 'route-85'],
    ]
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ network, calendar_mode: 'ROLLING', time_semantics: 'SCHEDULED_ONLY', weekdays }),
    }))
    const { container } = render(<PassBiNetworkCountdown network={network} now={now} />)
    await act(async () => { await Promise.resolve(); await Promise.resolve() })
    const board = container.querySelector('.network-summary-passage')!
    expect(board.getAttribute('role')).toBe('timer')
    expect(container.querySelectorAll('[role="timer"]')).toHaveLength(1)
    expect(board.querySelector('.station-board-double-apostrophe')).not.toBeNull()
    expect(board.querySelector('.passage-remaining')?.textContent).toBe('15:00')
    expect(container.querySelector('.network-summary-lines')).toBeNull()
    expect(container.querySelector('.network-summary-line')).toBeNull()
    expect(board.textContent).not.toContain('16B')
  })
})

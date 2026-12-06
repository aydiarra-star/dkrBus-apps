// @vitest-environment jsdom
import { act, cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { PassBiNetworkCountdown } from './PassBiCountdownBoard'

afterEach(() => { cleanup(); vi.unstubAllGlobals() })

describe.each(['DDD', 'AFTU'] as const)('affichage compact %s', network => {
  it('affiche chaque ligne avec son propre compte à rebours, ses arcs verts et son horloge', async () => {
    const now = Date.parse('2026-12-06T12:00:00Z')
    const weekdays = Array.from({ length: 7 }, () => []) as [number, string, string, string][][]
    weekdays[6] = [
      [12 * 3600 + 15 * 60, '16B', 'Gare Palais', 'route-16b'],
      [12 * 3600 + 15 * 60, '73', 'Station Ciel Oil', 'route-73'],
      [12 * 3600 + 25 * 60, '85', 'Liberté 5', 'route-85'],
      [12 * 3600 + 40 * 60, '218', 'Poste Thiaroye', 'route-218'],
    ]
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ network, calendar_mode: 'ROLLING', time_semantics: 'SCHEDULED_ONLY', weekdays }),
    }))
    const { container } = render(<PassBiNetworkCountdown network={network} now={now} />)
    await act(async () => { await Promise.resolve(); await Promise.resolve() })
    const board = container.querySelector('.network-summary-passage')!
    const rows = [...container.querySelectorAll('.network-summary-line')]
    expect(rows).toHaveLength(4)
    expect(rows.map(row => row.querySelector('small')?.textContent)).toEqual(['16B', '73', '85', '218'])
    expect(board.querySelectorAll('[role="timer"]')).toHaveLength(4)
    expect(board.querySelectorAll('.station-board-double-apostrophe')).toHaveLength(4)
    expect(rows[0].querySelector('.passage-remaining')?.textContent).toBe('15:00')
    expect(rows[1].querySelector('.passage-remaining')?.textContent).toBe('15:00')
  })
})

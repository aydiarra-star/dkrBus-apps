// @vitest-environment jsdom
import { act, cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { PassBiNetworkCountdown } from './PassBiCountdownBoard'

afterEach(() => { cleanup(); vi.unstubAllGlobals() })

describe.each(['DDD', 'AFTU'] as const)('affichage compact %s', network => {
  it('conserve une seule affiche fixe avec le prochain compte à rebours, les arcs verts uniquement pendant le service, sans secondes', async () => {
    const now = Date.parse('2026-12-06T12:00:00Z')
    const weekdays = Array.from({ length: 7 }, () => []) as [number, string, string, string][][]
    const firstDeparture = network === 'DDD' ? 5 * 3600 + 30 * 60 : 6 * 3600
    weekdays[6] = [
      [firstDeparture, '16B', 'Premier départ', 'route-16b'],
      [12 * 3600 + 15 * 60, '16B', 'Gare Palais', 'route-16b'],
      [12 * 3600 + 15 * 60, '73', 'Station Ciel Oil', 'route-73'],
      [12 * 3600 + 25 * 60, '85', 'Liberté 5', 'route-85'],
      [21 * 3600, '16B', 'Dernier passage', 'route-16b'],
    ]
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ network, calendar_mode: 'ROLLING', time_semantics: 'SCHEDULED_ONLY', weekdays }),
    }))
    const { container } = render(<PassBiNetworkCountdown network={network} now={now} />)
    await act(async () => { await Promise.resolve(); await Promise.resolve() })
    const board = container.querySelector('.network-summary-passage')!
    expect(board.getAttribute('role')).toBe('timer')
    expect(board.getAttribute('aria-label')).toContain('Horaire de référence, pas une information en temps réel')
    expect(board.getAttribute('title')).toContain('ne confirme pas le service réel')
    expect(container.querySelectorAll('[role="timer"]')).toHaveLength(1)
    expect(board.querySelector('.station-board-double-apostrophe')).not.toBeNull()
    expect(board.textContent).toContain('15 min')
    expect(board.querySelector('.passage-remaining, time')).toBeNull()
    expect(container.querySelector('.network-summary-lines')).toBeNull()
    expect(container.querySelector('.network-summary-line')).toBeNull()
    expect(board.textContent).not.toContain('16B')
  })
  
  it('retire les arcs verts hors service et les réactive exactement à l’ouverture', async () => {
    const start = '05:30'
    const end = network === 'DDD' ? '21:00' : '22:00'
    const openingAt = Date.parse(`2026-12-06T${start}:00Z`)
    const closingAt = Date.parse(`2026-12-06T${end}:00Z`)
    const weekdays = Array.from({ length: 7 }, () => []) as [number, string, string, string][][]
    const [startHour, startMinute] = start.split(':').map(Number)
    const [endHour, endMinute] = end.split(':').map(Number)
    weekdays[6] = [
      [startHour * 3600 + startMinute * 60, '16B', 'Départ réseau', 'route-16b'],
      [12 * 3600 + 15 * 60, '73', 'Gare Palais', 'route-73'],
      [endHour * 3600 + endMinute * 60, '16B', 'Dernier passage', 'route-16b'],
    ]
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ network, calendar_mode: 'ROLLING', time_semantics: 'SCHEDULED_ONLY', weekdays }),
    }))

    const { container, rerender } = render(<PassBiNetworkCountdown network={network} now={openingAt} />)
    await act(async () => { await Promise.resolve(); await Promise.resolve() })
    expect(container.querySelector('[role="timer"]')).not.toBeNull()
    expect(container.querySelector('svg')).not.toBeNull()

    rerender(<PassBiNetworkCountdown network={network} now={openingAt - 75 * 60_000} />)
    expect(container.querySelector('[role="timer"]')).toBeNull()
    expect(container.querySelector('svg')).toBeNull()
    expect(container.textContent).toContain('Service non démarré')

    rerender(<PassBiNetworkCountdown network={network} now={openingAt - 60 * 60_000} />)
    expect(container.querySelector('[role="timer"]')).toBeNull()
    expect(container.querySelector('svg')).toBeNull()

    rerender(<PassBiNetworkCountdown network={network} now={openingAt - 15 * 60_000} />)
    const upcoming = container.querySelector('.network-summary-passage.is-upcoming')!
    expect(upcoming.getAttribute('role')).toBe('timer')
    expect(upcoming.querySelector('svg')).toBeNull()
    expect(upcoming.textContent).toContain('15 min')
    expect(upcoming.getAttribute('aria-label')).toContain('Ouverture du service')
    expect(upcoming.querySelector('.passage-remaining, time')).toBeNull()

    rerender(<PassBiNetworkCountdown network={network} now={openingAt} />)
    expect(container.querySelector('.network-summary-passage.is-upcoming')).toBeNull()
    expect(container.querySelector('[role="timer"]')).not.toBeNull()
    expect(container.querySelector('svg')).not.toBeNull()

    rerender(<PassBiNetworkCountdown network={network} now={closingAt} />)
    expect(container.querySelector('[role="timer"]')).toBeNull()
    expect(container.querySelector('svg')).toBeNull()
    expect(container.textContent).toContain('Fin de service')
    expect(container.querySelector('.is-finished')).toBeNull()
  })

})

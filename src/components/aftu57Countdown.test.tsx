// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { EstimatedLineScheduleBoard } from './EstimatedLineScheduleBoard'

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-11-19T07:41:00Z'))
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe('affichage AFTU 57', () => {
  it('affiche les deux comptes à rebours et ouvre chaque séquence indépendante', () => {
    const { container } = render(<EstimatedLineScheduleBoard network="aftu_tata" />)
    const directions = [...container.querySelectorAll<HTMLButtonElement>('[data-line-code="57"] .station-board-direction-toggle')]
    expect(directions).toHaveLength(2)
    for (const direction of directions) {
      expect(direction.querySelector('[role="timer"]')).not.toBeNull()
      expect(direction.querySelector('.station-board-passage strong')?.textContent?.trim()).not.toBe('')
    }

    fireEvent.click(directions[0])
    let rows = [...container.querySelectorAll<HTMLElement>('.bus-occurrences-list li')]
    expect(rows).toHaveLength(56)
    expect(rows[0].textContent).toContain('Terminus 57')
    expect(rows.at(-1)?.textContent).toContain('Route Des Niayes / Av. Abdel Aziz')

    fireEvent.click(directions[1])
    rows = [...container.querySelectorAll<HTMLElement>('.bus-occurrences-list li')]
    expect(rows).toHaveLength(57)
    expect(rows.at(-1)?.textContent).toContain('Terminus 57')
  })
})

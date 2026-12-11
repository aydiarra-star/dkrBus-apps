// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'
import { MaritimeFerrySummary } from './MaritimeFerryBoard'

describe('compte à rebours maritime', () => {
  it('n’affiche aucun demi-arc avant la reprise, même pendant la dernière heure', () => {
    // Dimanche : le premier service F2 démarre à 06:00.
    const now = Date.parse('2026-12-06T05:45:00Z')
    const { container } = render(<MaritimeFerrySummary now={now} />)
    const summary = container.querySelector('.maritime-summary-countdown')!
    expect(summary.textContent).toContain('15 min')
    expect(summary.querySelector('.station-board-double-apostrophe')).toBeNull()
    expect(summary.querySelector('time, .passage-remaining')).toBeNull()
  })

  it('affiche les demi-arcs dès la reprise et conserve uniquement les minutes', () => {
    const now = Date.parse('2026-12-06T06:01:00Z')
    const { container } = render(<MaritimeFerrySummary now={now} />)
    const summary = container.querySelector('.maritime-summary-countdown')!
    expect(summary.textContent).toMatch(/\\d+ min/)
    expect(summary.querySelector('.station-board-double-apostrophe')).not.toBeNull()
    expect(summary.querySelector('time, .passage-remaining')).toBeNull()
    expect(summary.textContent).not.toMatch(/\\d+ s/)
  })
})

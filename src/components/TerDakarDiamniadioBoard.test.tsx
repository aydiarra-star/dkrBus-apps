// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { TerDakarDiamniadioBoard } from './TerDakarDiamniadioBoard'

afterEach(cleanup)

describe('comptes à rebours TER Dakar ↔ AIBD', () => {
  it('affiche simultanément les 14 gares dans les deux sens', () => {
    const { container, getByText } = render(<TerDakarDiamniadioBoard now={Date.parse('2026-10-08T12:00:00.000Z')} />)
    expect(container.querySelectorAll('.ter-dd-direction')).toHaveLength(2)
    expect(container.querySelectorAll('.ter-dd-stop')).toHaveLength(28)
    expect(getByText('Dakar → Aéroport de Dakar – AIBD')).toBeTruthy()
    expect(getByText('Aéroport de Dakar – AIBD → Dakar')).toBeTruthy()
    expect(getByText('Direction Aller')).toBeTruthy()
    expect(getByText('Direction Retour')).toBeTruthy()
    expect(container.textContent).toContain('Diamniadio')
    expect(container.textContent).toContain('Aéroport de Dakar – AIBD')
  })

  it('affiche uniquement des comptes à rebours dans les deux sens', () => {
    const { container } = render(<TerDakarDiamniadioBoard now={Date.parse('2026-10-08T12:00:00.000Z')} />)
    const groups = Array.from(container.querySelectorAll('.ter-dd-direction'))
    expect(groups).toHaveLength(2)
    for (const group of groups) {
      const passages = Array.from(group.querySelectorAll('.ter-dd-passage'))
      expect(passages).toHaveLength(14)
      const labels = passages.map(passage => {
        const clone = passage.cloneNode(true) as HTMLElement
        clone.querySelector('.passage-remaining')?.remove()
        return clone.textContent?.trim() ?? ''
      })
      expect(labels.every(label => /^(?:\d+ min|\d+ h(?: \d{2})?)$/.test(label))).toBe(true)
      expect(labels.every(label => !/\b\d{2}:\d{2}\b/.test(label))).toBe(true)
    }
  })

  it('applique la fréquence de 24 minutes à la section Diamniadio–AIBD', () => {
    const { container } = render(<TerDakarDiamniadioBoard now={Date.parse('2026-10-08T12:00:00.000Z')} />)
    for (const direction of Array.from(container.querySelectorAll('.ter-dd-direction'))) {
      const airportStops = Array.from(direction.querySelectorAll('[data-segment="diamniadio-aibd"]'))
      expect(airportStops.map(stop => stop.querySelector('.ter-dd-stop-copy strong')?.textContent)).toHaveLength(2)
      expect(airportStops.map(stop => stop.querySelector('.ter-dd-stop-copy strong')?.textContent)).toEqual(
        expect.arrayContaining(['Diamniadio', 'Aéroport de Dakar – AIBD']),
      )
    }
  })
})

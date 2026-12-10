// @vitest-environment jsdom
import { cleanup, fireEvent, render, within } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { DddVariantNote, AftuReferenceNote } from './BusTerminusNotes'
import { BusCoverageNote } from './BusCoverageNote'
import { BusLineScheduleBoard } from './EstimatedLineScheduleBoard'

afterEach(cleanup)

it('does not render internal DDD or AFTU reference annotations to passengers', () => {
  const { container: ddd } = render(<DddVariantNote code="6" />)
  expect(ddd.textContent).toBe('')
  const { container: aftu } = render(<AftuReferenceNote name="AFTU 87" d={{} as never} />)
  expect(aftu.textContent).toBe('')
})

it('keeps DDD source-specific terminus notes out of the passenger board', () => {
  const { container } = render(<BusLineScheduleBoard network="ddd" now={Date.parse('2026-11-19T19:00Z')} />)
  expect(container.querySelector('.bus-variant-note, .bus-survey-note')).toBeNull()
})

it('keeps TATA source-specific interchange notes out of the passenger board', () => {
  const { container } = render(<BusLineScheduleBoard network="aftu_tata" now={Date.parse('2026-11-19T19:00Z')} />)
  fireEvent.click(within(container).getByRole('button', { name: 'TATA' }))
  expect(container.querySelector('.bus-survey-note, .bus-variant-note')).toBeNull()
  expect(container.querySelectorAll('a[href^="http"]')).toHaveLength(0)
})


it('keeps coverage explanations free of external-source references', () => {
  const { container } = render(<BusCoverageNote family="ddd" />)
  expect(container.textContent).not.toMatch(/fiche externe|source|moovit|cetud|http/i)
  expect(container.textContent).toContain('Les projections restent distinctes des passages confirmés.')
})

// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { BUS_BOARD_LINES } from '../domain/busBoardCatalog'
import type { BusFamily } from '../domain/busPassageBoard'
import { compileSign } from '../domain/busSignReading'
import { midnight } from '../domain/stopPassageCountdown'
import { BusDirectionPanel } from './EstimatedLineScheduleBoard'

afterEach(cleanup)
function panel(family: BusFamily, code: string, i: number, iso = '2026-11-19T19:00Z', estimates = false) {
  const d = BUS_BOARD_LINES[family].find(l => l.code === code)!.directions[i]
  const now = Date.parse(iso), sign = compileSign(d, midnight(now), estimates)
  const { container } = render(<BusDirectionPanel {...{d, sign, estimates, now}} name={`${family.toUpperCase()} ${code}`} open toggle={()=>{}} id="reading" />)
  return { container, rows: container.querySelectorAll('.bus-occurrences li') }
}
it.each([
  ['ddd','6',2], ['ddd','6',3], ['ddd','23',2], ['ddd','23',3],
  ['aftu','30',0], ['aftu','66',0], ['aftu','66',1],
  ['aftu','62',0], ['aftu','62',1], ['ddd','218',2],
] as const)('keeps timetable details free of external links: %s %s/%d', (f,code,i) => {
  const { container, rows } = panel(f,code,i,undefined,true)
  expect(rows.length).toBeGreaterThan(0)
  expect(container.querySelectorAll('a')).toHaveLength(0)
  expect(container.textContent).not.toMatch(/Consulter la fiche externe|Voir la fiche du sens|Index de la ligne|Source des heures/i)
})
it('keeps missing timetable cells visibly empty without external fallback links', () => {
  const { container } = panel('tata','60',1)
  expect(container.querySelectorAll('a')).toHaveLength(0)
  expect(container.textContent).not.toMatch(/fiche horaire externe|Consulter la fiche externe/i)
})
it.each([['aftu','57',0,'2026-11-19T19:00Z'], ['ddd','311',1,'2026-11-22T19:00Z'],
  ['aftu','30',1,'2026-11-21T23:00Z']] as const)('preserves timetable states without source links: %s %s/%d', (f,code,i,date) => {
  const { rows, container } = panel(f,code,i,date)
  expect(rows[0].querySelector('.station-board-passage strong')?.textContent).toBeTruthy()
  expect(container.querySelectorAll('a')).toHaveLength(0)
})

import { describe, expect, it } from 'vitest'
import { PASSENGER_LINE_SHEETS } from './passengerLineSheets'

describe('quarantaine des fiches AFTU secondaires non vérifiées', () => {
  it('n’expose pas les grilles Moovit quarantinées dans les fiches voyageurs', () => {
    const quarantined = new Set(['68', '70', '71', '72', '73'])
    const exposed = PASSENGER_LINE_SHEETS
      .filter(sheet => sheet.network === 'aftu' && quarantined.has(sheet.line) && sheet.url.includes('moovitapp.com'))
    expect(exposed).toEqual([])
  })
})

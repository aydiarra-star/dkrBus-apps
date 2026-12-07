import { describe, expect, it } from 'vitest'
import route from './aftu-41-directions.json'
import { BUS_BOARD_LINES } from '../domain/busBoardCatalog'
import { PASSENGER_LINE_SHEETS } from '../domain/passengerLineSheets'

describe('parcours AFTU 41 vérifié dans les deux sens', () => {
  it('conserve séparément les 60 arrêts Petersen → Guédiawaye', () => {
    expect(route.network).toBe('aftu')
    expect(route.code).toBe('41')
    expect(route.waypoints).toHaveLength(60)
    expect(route.waypoints[0]).toBe('Avenue Petersen, 15')
    expect(route.waypoints.at(-1)).toBe('Arrêt De Bus')
    expect(route.officialRouteSourceUrl).toBe('https://aftu-senegal.org/map/dakar-urbain-ligne-41/')
    expect(route.detailSourceUrl).toBe(route.outboundSchedule.sourceUrl)
  })

  it('conserve séparément les 61 arrêts Guédiawaye → Petersen', () => {
    expect(route.inboundWaypoints).toHaveLength(61)
    expect(route.inboundWaypoints[0]).toBe('Arrêt De Bus')
    expect(route.inboundWaypoints.at(-1)).toBe('Avenue Petersen, 15')
    expect(route.inboundDetailSourceUrl).toBe(route.inboundSchedule.sourceUrl)
    expect(route.waypoints).not.toEqual([...route.inboundWaypoints].reverse())
  })

  it('conserve les fenêtres et fréquences propres à chaque sens', () => {
    expect(route.outboundSchedule.weekday).toEqual({ start: '05:30', end: '22:47', interval: '17 min' })
    expect(route.outboundSchedule.saturday).toEqual({ start: '05:50', end: '22:38', interval: '28 min' })
    expect(route.inboundSchedule.weekday).toEqual({ start: '05:20', end: '22:50', interval: '15 min' })
    expect(route.inboundSchedule.saturday).toEqual({ start: '05:40', end: '22:45', interval: '25 min' })
    expect(route.outboundSchedule.sunday).toEqual(route.outboundSchedule.saturday)
    expect(route.inboundSchedule.sunday).toEqual(route.inboundSchedule.saturday)
  })

  it('conserve les deux fiches documentaires sans activer un corridor non confirmé', () => {
    const line = BUS_BOARD_LINES.aftu.find((entry) => entry.code === '41')
    expect(route.sourceStatus).toBe('unverified-terminal-crosswalk')
    expect(line?.directions.map((direction) => direction.label)).toEqual(['Aller', 'Retour'])
    expect(line?.directions.every((direction) => !direction.source.includes('moovitapp.com') && !direction.directionPage?.includes('moovitapp.com'))).toBe(true)
    expect(line?.directions.some((direction) => direction.source === 'https://aftu-senegal.org/infos-pratiques/')).toBe(true)
  })
})


describe('quarantaine des fiches AFTU 41', () => {
  it('n’expose pas les deux fiches Moovit non raccordées dans les feuilles passagers', () => {
    expect(PASSENGER_LINE_SHEETS.some((sheet) => sheet.network === 'aftu' && sheet.line === '41' && [60, 61].includes(sheet.labels.length))).toBe(false)
  })
})

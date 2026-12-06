import { describe, expect, it } from 'vitest'
import { BUS_BOARD_LINES } from './busBoardCatalog'
import { compileSign } from './busSignReading'
import { midnight } from './stopPassageCountdown'

const line = BUS_BOARD_LINES.aftu.find(item => item.code === '57')!
const at = (clock: string) => Date.parse(`2026-11-19T${clock}:00Z`)

describe('AFTU 57 — compte à rebours sur les deux grilles publiées', () => {
  it('rattache chaque grille Moovit au bon sens et conserve ses propres arrêts', () => {
    const [rufisqueToLiberte, liberteToRufisque] = line.directions
    expect(line.directions).toHaveLength(2)
    expect([rufisqueToLiberte.from, rufisqueToLiberte.to]).toEqual(['Rufisque', 'Liberté 6'])
    expect([liberteToRufisque.from, liberteToRufisque.to]).toEqual(['Liberté 6', 'Rufisque'])
    expect(rufisqueToLiberte.points).toHaveLength(56)
    expect(liberteToRufisque.points).toHaveLength(57)
    expect(rufisqueToLiberte.points).not.toEqual(liberteToRufisque.points)
    expect(rufisqueToLiberte.points).not.toEqual([...liberteToRufisque.points].reverse())
    expect(rufisqueToLiberte.sourceHours?.weekday?.ranks).toHaveLength(56)
    expect(liberteToRufisque.sourceHours?.weekday?.ranks).toHaveLength(57)
    expect(rufisqueToLiberte.sourceHours?.source).toContain('4256239')
    expect(liberteToRufisque.sourceHours?.source).toContain('4256238')
  })

  it('calcule les deux prochains départs depuis les cellules transcrites, sans cadence reconstituée', () => {
    const now = at('07:41')
    const day = midnight(now)
    const [rufisqueToLiberte, liberteToRufisque] = line.directions
    const outbound = compileSign(rufisqueToLiberte, day).at(1, now)
    const inbound = compileSign(liberteToRufisque, day).at(1, now)
    expect(outbound.kind).toBe('weekly')
    expect(inbound.kind).toBe('weekly')
    expect(outbound.passage).toEqual({ state: 'active', minutes: 9, at: at('07:50') })
    expect(inbound.passage).toEqual({ state: 'active', minutes: 11, at: at('07:52') })
    expect(compileSign(rufisqueToLiberte, day).at(56, now).kind).toBe('weekly')
    expect(compileSign(liberteToRufisque, day).at(57, now).kind).toBe('weekly')
  })
})

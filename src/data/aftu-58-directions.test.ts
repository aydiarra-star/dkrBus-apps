import { describe, expect, it } from 'vitest'
import route from './aftu-58-directions.json'
import { BUS_BOARD_LINES } from '../domain/busBoardCatalog'

describe('ligne AFTU 58 — séquence utilisateur validée de 49 arrêts', () => {
  it('conserve les 49 arrêts dans l’ordre exact transmis et validé', () => {
    const stops = route.projectValidatedDirections.inbound.waypoints
    expect(stops).toHaveLength(49)
    expect(stops.slice(0, 4)).toEqual([
      'Sham Terminus 38 45 58',
      'Sham',
      'Sham',
      'Eglise Saint Joseph',
    ])
    expect(stops.slice(-4)).toEqual([
      'Garage Comico',
      'Comico',
      'Diouma Dji',
      'Terminus 43 Yeumbeul Nord',
    ])
    expect(stops.filter((stop) => stop === 'Sham')).toHaveLength(2)
    expect(route.projectValidatedDirections.inbound.validatedAt).toBe('2026-12-08')
  })

  it('publie la séquence validée comme direction distincte sans fabriquer de compte à rebours', () => {
    const line = BUS_BOARD_LINES.aftu.find((entry) => entry.code === '58')
    const validated = line?.directions.find((direction) => direction.label === 'Retour · 49 arrêts validés')
    expect(validated?.from).toBe('SAHM / Gueule Tapée')
    expect(validated?.to).toBe('COMICO Yeumbeul / Terminus 43')
    expect(validated?.points).toEqual(route.projectValidatedDirections.inbound.waypoints)
    expect(validated?.points).toHaveLength(49)
    expect(validated?.clock).toBeNull()
    expect(validated?.projectValidated).toBe(true)
    expect(validated?.reason).toContain('aucun compte à rebours')
  })

  it('préserve les deux fiches Moovit distinctes et ne complète pas le sens à 41 arrêts', () => {
    expect(route.waypoints).toHaveLength(39)
    expect(route.inboundWaypoints).toHaveLength(43)
    const line = BUS_BOARD_LINES.aftu.find((entry) => entry.code === '58')
    expect(line?.directions.filter((direction) => direction.directionPage?.includes('moovitapp.com'))).toHaveLength(2)
    expect(route.projectValidatedDirections.inbound.waypoints).not.toEqual(route.inboundWaypoints)
    expect(Object.hasOwn(route.projectValidatedDirections, 'outbound')).toBe(false)
  })
})

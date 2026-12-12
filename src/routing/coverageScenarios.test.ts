import { describe, expect, it } from 'vitest'
import { getCorridorStop } from '../domain/corridors'
import { dakarNetwork, planDakarJourney } from './dakar'

const departAt = Date.parse('2026-11-18T08:01:00Z') / 1000 // Dakar is UTC+0.
const point = (stopId: string) => {
  const stop = getCorridorStop(stopId)
  if (!stop) throw new Error(`Missing reference point ${stopId}`)
  return { stopId, lat: stop.lat, lng: stop.lon }
}
const calculate = (from: string, to: string) => planDakarJourney(point(from), point(to), { departAt })

describe('representative coverage scenarios on the admitted passenger graph', () => {
  it.each([
    ['TER · Dakar → Pikine', 'ter-dakar', 'ter-pikine', 'ter-dakar-diamniadio', 'Dakar → Diamniadio'],
    ['TER · Rufisque → Diamniadio', 'ter-rufisque', 'ter-diamniadio', 'ter-dakar-diamniadio', 'Dakar → Diamniadio'],
    ['BRT · Guédiawaye → Petersen', 'brt-prefecture-guediawaye', 'brt-petersen', 'brt-b1', 'Préfecture de Guédiawaye → Petersen'],
    ['BRT · Parcelles call → Petersen', 'brt-parcelles', 'brt-petersen', 'brt-b1', 'Préfecture de Guédiawaye → Petersen'],
  ] as const)('%s stays on the admitted directional service', (_label, from, to, lineId, direction) => {
    const result = calculate(from, to)
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.options.length).toBeGreaterThan(0)
    expect(result.options.every(option => option.changes === 0)).toBe(true)
    expect(result.options[0].legs.filter(leg => leg.kind === 'ride').map(leg => leg.lineId)).toEqual([lineId])
    expect(result.options[0].legs.find(leg => leg.kind === 'ride')).toMatchObject({ direction })
  })

  it.each([
    ['unsupported reverse TER direction', 'ter-pikine', 'ter-dakar', 'NO_PATH'],
    ['TER/BRT transfer without a verified connection', 'ter-rufisque', 'brt-prefecture-guediawaye', 'NO_PATH'],
    ['DDD/BRT transfer without a verified connection', 'ddd-petersen', 'brt-grande-mosquee', 'UNVERIFIED_ACCESS'],
    ['AFTU/TER transfer without an admitted AFTU service and walk', 'aftu-colobane', 'ter-hann', 'UNVERIFIED_ACCESS'],
    ['DDD/TER transfer without a verified connection', 'ddd-parcelles', 'ter-rufisque', 'UNVERIFIED_ACCESS'],
  ] as const)('refuses %s rather than inventing a route', (_label, from, to, code) => {
    const result = calculate(from, to)
    expect(result).toMatchObject({ ok: false, code })
    expect(result).not.toHaveProperty('options')
  })

  it('keeps the graph limited to admitted networks and uses walking edges only for access or egress', () => {
    expect([...new Set(dakarNetwork.patterns.map(pattern => pattern.network))].sort()).toEqual(['brt', 'ddd', 'ter'])
    expect(dakarNetwork.samePlatform.size).toBe(0)
    const walkingEdges = [...dakarNetwork.walking.values()].flat()
    expect(walkingEdges).toHaveLength(4)
    expect(walkingEdges.every(edge => edge.onlyFor === 'access' || edge.onlyFor === 'egress')).toBe(true)
    expect(dakarNetwork.patterns.filter(pattern => pattern.network === 'ddd')).toHaveLength(2)
    expect(dakarNetwork.patterns.filter(pattern => pattern.network === 'aftu_tata')).toHaveLength(0)
  })
})

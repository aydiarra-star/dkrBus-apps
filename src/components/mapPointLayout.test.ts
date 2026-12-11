import { describe, expect, it } from 'vitest'
import { packMapPoints } from './mapPointLayout'

describe('packMapPoints', () => {
  it('keeps the existing full-label collision spacing by default', () => {
    const points = [{ point: 'A', x: 0, y: 0 }, { point: 'B', x: 30, y: 0 }]
    expect(packMapPoints(points, { x: 200, y: 100 })).toHaveLength(1)
  })

  it('uses compact collision spacing on the network map without merging nearby distinct stops', () => {
    const points = [{ point: 'A', x: 0, y: 0 }, { point: 'B', x: 30, y: 0 }]
    const groups = packMapPoints(points, { x: 200, y: 100 }, { width: 18, height: 18 })
    expect(groups).toHaveLength(2)
    expect(groups.flatMap(group => group.members).sort()).toEqual(['A', 'B'])
  })

  it('still groups stops at the same screen position and preserves every member', () => {
    const points = [{ point: 'A', x: 10, y: 10 }, { point: 'B', x: 10, y: 10 }, { point: 'C', x: 11, y: 10 }]
    const groups = packMapPoints(points, { x: 200, y: 100 }, { width: 18, height: 18 })
    expect(groups).toHaveLength(1)
    expect(groups[0].members.sort()).toEqual(['A', 'B', 'C'])
  })
})

import { describe, expect, it } from 'vitest'
import { POINT_HEIGHT, POINT_WIDTH, packMapPoints } from './mapPointLayout'
const size = { x: 393, y: 284 }
const pack = (coords: number[][]) => packMapPoints(coords.map(([x,y],point) => ({ point,x,y })), size)
describe('séparation des cibles en pixels', () => {
  it('keeps an on-screen anchor, retains a coincident and an off-screen member, no chain across the city', () => {
    const groups = pack([[-2,80],[3,80],[3,80],[60,80],[117,80],[121,119]])
    expect(groups.map(g => g.members)).toEqual([[1,2,3,0],[4],[5]])
    expect(groups.map(g => [g.x,g.y])).toEqual([[3,80],[117,80],[121,119]])
  })
  it('separates hit boxes even across grid boundaries and never drops IDs in dense clusters', () => {
    const coords = Array.from({ length: 1200 }, (_,i) => [(137*i)%569-90,(71*i)%391-18])
    const groups = pack(coords)
    expect(groups.flatMap(g => g.members).sort((a,b) => a-b)).toEqual(coords.map((_, i) => i))
    for (const [i,a] of groups.entries()) for (const b of groups.slice(i+1)) {
      expect(Math.abs(a.x-b.x) >= POINT_WIDTH || Math.abs(a.y-b.y) >= POINT_HEIGHT).toBe(true)
    }
  })
})

describe('compact map point layout', () => {
  it('keeps nearby distinct stops separate when compact markers are used', () => {
    const points = [{ point: 'A', x: 0, y: 0 }, { point: 'B', x: 30, y: 0 }]
    const groups = packMapPoints(points, { x: 200, y: 100 }, { width: 18, height: 18 })
    expect(groups).toHaveLength(2)
    expect(groups.flatMap(group => group.members).sort()).toEqual(['A', 'B'])
  })

  it('groups coincident stops and preserves every member with compact markers', () => {
    const points = [{ point: 'A', x: 10, y: 10 }, { point: 'B', x: 10, y: 10 }, { point: 'C', x: 11, y: 10 }]
    const groups = packMapPoints(points, { x: 200, y: 100 }, { width: 18, height: 18 })
    expect(groups).toHaveLength(1)
    expect(groups[0].members.sort()).toEqual(['A', 'B', 'C'])
  })
})

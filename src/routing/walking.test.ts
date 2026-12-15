import { describe, expect, it } from 'vitest'
import type { Footway, Network } from './model'
import { walkingTree, walkingTreeTo } from './walking'

function edge(overrides: Partial<Footway> = {}): Footway {
  return {
    id: 'a-to-b',
    from: 'a',
    to: 'b',
    name: 'reviewed sidewalk',
    kind: 'sidewalk',
    access: 'public',
    crossingsAndBarriersChecked: true,
    stepFree: 'yes',
    evidence: { status: 'reviewed', reference: 'synthetic test', date: '2026-12-15' },
    positions: [],
    meters: 40,
    ...overrides,
  }
}

function network(edges: Footway[]): Network {
  const walking = new Map<string, Footway[]>()
  for (const item of edges) walking.set(item.from, [...(walking.get(item.from) ?? []), item])
  return { walking } as unknown as Network
}

describe('walkingTreeTo', () => {
  it('reuses bounded trees only for the same network and search parameters', () => {
    const net = network([edge()])
    const first = walkingTreeTo(net, 'b', 100, false, 'egress')
    expect(walkingTreeTo(net, 'b', 100, false, 'egress')).toBe(first)
    expect(walkingTreeTo(net, 'b', 50, false, 'egress')).not.toBe(first)
    const forward = walkingTree(net, 'a', 100, false, 'access')
    expect(walkingTree(net, 'a', 100, false, 'access')).toBe(forward)
    expect(walkingTree(net, 'a', 100, true, 'access')).not.toBe(forward)
  })

  it('finds directed origins that can reach the selected egress point in one reverse search', () => {
    const distances = walkingTreeTo(network([edge(), edge({
      id: 'c-to-a', from: 'c', to: 'a', meters: 25,
    })]), 'b', 100, false, 'egress')
    expect(distances.get('a')).toBe(40)
    expect(distances.get('c')).toBe(65)
    expect(distances.has('b')).toBe(true)
  })

  it('does not reverse the walking direction or borrow access-only links for egress', () => {
    const distances = walkingTreeTo(network([
      edge(),
      edge({ id: 'b-to-d', from: 'b', to: 'd', onlyFor: 'access' }),
    ]), 'a', 100, false, 'egress')
    expect(distances.has('b')).toBe(false)
    expect(distances.has('d')).toBe(false)
  })

  it('respects the walking budget and step-free constraint', () => {
    const net = network([edge(), edge({
      id: 'c-to-b', from: 'c', to: 'b', meters: 80, stepFree: 'no',
    })])
    expect(walkingTreeTo(net, 'b', 30, false, 'egress').has('a')).toBe(false)
    const stepFree = walkingTreeTo(net, 'b', 100, true, 'egress')
    expect(stepFree.has('a')).toBe(true)
    expect(stepFree.has('c')).toBe(false)
  })
})

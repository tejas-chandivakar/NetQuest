import { describe, expect, test } from 'vitest'
import { electStp, stpCost } from './stp'

describe('electStp', () => {
  test('empty graph', () => {
    expect(electStp([], [])).toEqual({ rootId: '', ports: [], blockedLinks: [] })
  })

  test('picks lowest-priority switch as root', () => {
    const r = electStp(
      [
        { id: 'a', priority: 32768 },
        { id: 'b', priority: 4096 },
        { id: 'c', priority: 32768 },
      ],
      [],
    )
    expect(r.rootId).toBe('b')
  })

  test('priority tie broken by id', () => {
    const r = electStp(
      [
        { id: 'z', priority: 32768 },
        { id: 'a', priority: 32768 },
      ],
      [],
    )
    expect(r.rootId).toBe('a')
  })

  test('breaks a 3-switch triangle loop', () => {
    const switches = [
      { id: 'a', priority: 100 },
      { id: 'b', priority: 200 },
      { id: 'c', priority: 300 },
    ]
    const links = [
      { id: 'ab', a: 'a', b: 'b', cost: 4 },
      { id: 'ac', a: 'a', b: 'c', cost: 4 },
      { id: 'bc', a: 'b', b: 'c', cost: 4 },
    ]
    const r = electStp(switches, links)
    expect(r.rootId).toBe('a')
    expect(r.blockedLinks).toHaveLength(1)
    expect(r.blockedLinks[0]).toBe('bc')
  })

  test('two switches, one link — no block', () => {
    const r = electStp(
      [
        { id: 'a', priority: 100 },
        { id: 'b', priority: 200 },
      ],
      [{ id: 'ab', a: 'a', b: 'b', cost: 4 }],
    )
    expect(r.blockedLinks).toHaveLength(0)
    const roles = r.ports.map((p) => `${p.switchId}:${p.role}`).sort()
    expect(roles).toEqual(['a:designated', 'b:root'])
  })

  test('parallel links between 2 switches — one blocks', () => {
    const r = electStp(
      [
        { id: 'a', priority: 100 },
        { id: 'b', priority: 200 },
      ],
      [
        { id: 'l1', a: 'a', b: 'b', cost: 4 },
        { id: 'l2', a: 'a', b: 'b', cost: 4 },
      ],
    )
    expect(r.blockedLinks).toHaveLength(1)
  })
})

describe('stpCost', () => {
  test('standard values', () => {
    expect(stpCost(10)).toBe(100)
    expect(stpCost(100)).toBe(19)
    expect(stpCost(1000)).toBe(4)
    expect(stpCost(10000)).toBe(2)
  })
})

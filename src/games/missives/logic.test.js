import { describe, it, expect } from 'vitest'
import { derangement, correctCount, swapUpdate, teamValidator } from './logic.js'

describe('missives', () => {
  it('derangement sans point fixe', () => {
    const ids = Array.from({ length: 15 }, (_, i) => `p${i + 1}`)
    for (let n = 0; n < 200; n++) {
      const a = derangement(ids)
      expect(correctCount(a)).toBe(0)
      expect(new Set(Object.values(a)).size).toBe(ids.length)
    }
  })
  it('swapUpdate échange et valide les ids', () => {
    const a = { x: 'y', y: 'x', z: 'z' }
    expect(swapUpdate(a, 'x', 'z')).toEqual({ x: 'z', z: 'y' })
    expect(swapUpdate(a, 'x', 'x')).toBeNull()
    expect(swapUpdate(a, 'x', 'inconnu')).toBeNull()
  })
  it('la validation d\'un joueur bloque son équipe et le premier fait foi', () => {
    const roster = { a: { team: 'X' }, b: { team: 'X' }, c: { team: 'Y' } }
    const boards = { a: { validated: true, validatedAt: 20 }, b: { validated: true, validatedAt: 10 }, c: { validated: false } }
    expect(teamValidator(boards, roster, 'X')).toBe('b')
    expect(teamValidator(boards, roster, 'Y')).toBeNull()
    expect(teamValidator(null, roster, 'X')).toBeNull()
  })
  it('correctCount', () => {
    expect(correctCount({ a: 'a', b: 'c', c: 'b', d: 'd' })).toBe(2)
  })
})

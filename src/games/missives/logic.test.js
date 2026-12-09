import { describe, it, expect } from 'vitest'
import { derangement, correctCount, swapUpdate, teamValidator, teamsWhoFound, roundScores, ranking, matchingTotal } from './logic.js'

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
  it('les coches et les points viennent du plateau validé', () => {
    const roster = { a: { team: 'X' }, b: { team: 'X' }, c: { team: 'Y' } }
    const boards = {
      a: { validated: true, validatedAt: 10, assignment: { a: 'a', b: 'c', c: 'b' } },
      b: { validated: false, assignment: { a: 'a', b: 'b', c: 'c' } },
      c: { validated: false, assignment: { a: 'a', b: 'b', c: 'c' } },
    }
    expect(teamsWhoFound(boards, roster, ['X', 'Y'], 'a')).toEqual(['X'])
    expect(teamsWhoFound(boards, roster, ['X', 'Y'], 'b')).toEqual([])
    expect(roundScores(boards, roster, ['X', 'Y'])).toEqual({ X: 1, Y: 0 })
  })
  it('classement cumulé sur les deux manches avec ex æquo', () => {
    const scores = { music: { X: 3, Y: 5, Z: 1 }, film: { X: 4, Y: 2, Z: 0 } }
    expect(ranking(scores, ['music', 'film'], ['X', 'Y', 'Z']).map((r) => [r.team, r.total, r.rank]))
      .toEqual([['X', 7, 1], ['Y', 7, 1], ['Z', 1, 3]])
    expect(ranking({ music: { X: 3 } }, ['music', 'film'], ['X'])[0].rounds).toEqual([3, null])
  })
  it('le total de Shodo Matching additionne les manches enregistrées', () => {
    expect(matchingTotal({ music: { X: 3 }, film: { X: 4, Y: 1 } }, 'X')).toBe(7)
    expect(matchingTotal({ music: { X: 3 } }, 'Y')).toBe(0)
    expect(matchingTotal(null, 'X')).toBe(0)
  })
  it('correctCount', () => {
    expect(correctCount({ a: 'a', b: 'c', c: 'b', d: 'd' })).toBe(2)
  })
})

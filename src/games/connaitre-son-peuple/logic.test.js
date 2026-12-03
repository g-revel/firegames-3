import { describe, it, expect } from 'vitest'
import { computeDeltas } from './logic.js'

describe('computeDeltas (classement 1224)', () => {
  it('écarts 0,1,1,2,3 → rangs 1,2,2,4,5 → +5,+2,+2,−2,−5', () => {
    const d = computeDeltas({ a: 10, b: 11, c: 9, d: 12, e: 13 }, 10)
    expect(d).toEqual({ a: 5, b: 2, c: 2, d: -2, e: -5 })
  })
  it('un seul joueur : premier, +5', () => {
    expect(computeDeltas({ a: 3 }, 8)).toEqual({ a: 5 })
  })
  it('tous ex-aequo : tous premiers', () => {
    expect(computeDeltas({ a: 5, b: 5 }, 5)).toEqual({ a: 5, b: 5 })
  })
  it('deux joueurs : le plus proche +5, l\'autre rang 2 → +2 (bonus avant pénalité)', () => {
    expect(computeDeltas({ a: 5, b: 9 }, 5)).toEqual({ a: 5, b: 2 })
  })
  it('aucune réponse', () => {
    expect(computeDeltas({}, 5)).toEqual({})
  })
})

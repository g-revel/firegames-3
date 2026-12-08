import { describe, it, expect } from 'vitest'
import { reduce, initialState, pointsFor, jokerCount } from './logic.js'

const ids = Array.from({ length: 16 }, (_, i) => `t${i + 1}`)
const run = (state, ...actions) => actions.reduce((s, a) => reduce(s, a, ids), state)
const spin = { type: 'spin', spinId: 1 }
const reveal = { type: 'reveal' }
const good = { type: 'judge', correct: true }
const bad = { type: 'judge', correct: false }
const take = { type: 'greed', take: true }
const refuse = { type: 'greed', take: false }

function openFirst(joker) {
  const s = run(initialState(), spin)
  const id = ids.find((i) => s.jokers.includes(i) === joker)
  return run(s, { type: 'open', id })
}

describe('spin and greed', () => {
  it('un quart des thèmes restants en joker, jusqu\'à la fin', () => {
    let s = initialState()
    const counts = []
    const orders = []
    while (s.phase !== 'end') {
      s = run(s, spin)
      counts.push(s.jokers.length)
      expect(s.jokers.every((id) => !(id in s.done))).toBe(true)
      orders.push([])
      for (let t = 0; t < 4; t++) {
        const id = ids.find((i) => !(i in s.done))
        orders.at(-1).push(s.turn)
        s = run(s, { type: 'open', id }, reveal, bad, { type: 'close' })
      }
    }
    expect(counts).toEqual([4, 3, 2, 1])
    expect(orders).toEqual([[0, 1, 2, 3], [1, 2, 3, 0], [2, 3, 0, 1], [3, 0, 1, 2]])
    expect(jokerCount(16)).toBe(4)
    expect(Object.keys(s.done)).toHaveLength(16)
  })

  it('refuser la 2e question sécurise les points', () => {
    const s = run(openFirst(false), reveal, good, refuse)
    expect(s.scores[0]).toBe(pointsFor('q1', false))
  })

  it('rater la 2e question fait tout perdre sur le thème, pas les points précédents', () => {
    const start = { ...openFirst(false), scores: [5, 0, 0, 0] }
    const s = run(start, reveal, good, take, reveal, bad)
    expect(s.scores[0]).toBe(5)
    expect(s.gain).toBe(0)
  })

  it('barème : 1 ou 3 points, 2 ou 4 sur un joker', () => {
    const one = (joker) => run(openFirst(joker), reveal, good, refuse).scores[0]
    const two = (joker) => run(openFirst(joker), reveal, good, take, reveal, good).scores[0]
    expect([one(false), two(false), one(true), two(true)]).toEqual([1, 3, 2, 4])
  })

  it('ignore un double clic et permet d\'annuler', () => {
    const judged = run(openFirst(false), reveal, bad)
    expect(run(judged, bad)).toEqual(judged)
    const undone = run(judged, { type: 'undo' })
    expect(undone.phase).toBe('a1')
    expect(undone.done ?? {}).toEqual({})
  })

  it('la neige se coupe et se réactive sans être touchée par une annulation', () => {
    const off = run(openFirst(false), { type: 'snow' })
    expect(off.snow).toBe(false)
    const undone = run(off, { type: 'undo' })
    expect(undone.phase).toBe('pick')
    expect(undone.snow).toBe(false)
    expect(run(undone, { type: 'snow' }).snow).toBe(true)
  })

  it('supporte les clés vides supprimées par Firebase', () => {
    expect(reduce({ phase: 'spin' }, spin, ids).phase).toBe('pick')
  })
})

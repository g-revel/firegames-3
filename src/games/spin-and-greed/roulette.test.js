import { describe, it, expect } from 'vitest'
import { rouletteSteps } from './roulette.js'

const ids = Array.from({ length: 16 }, (_, i) => `t${i + 1}`)

describe('roulette', () => {
  it('ralentit, tient dans la durée et change de cases à chaque saut', () => {
    const steps = rouletteSteps(ids, 4, 3500)
    const gaps = steps.slice(1).map((s, i) => s.at - steps[i].at)
    expect(steps.at(-1).at).toBeLessThan(3500)
    expect(gaps.at(-1)).toBeGreaterThan(gaps[0] * 2)
    steps.slice(1).forEach((s, i) => {
      expect(s.lit).toHaveLength(4)
      expect(s.lit.some((id) => steps[i].lit.includes(id))).toBe(false)
    })
  })
  it('fonctionne quand il ne reste que 4 thèmes', () => {
    expect(rouletteSteps(ids.slice(0, 4), 1, 3500).every((s) => s.lit.length === 1)).toBe(true)
  })
})

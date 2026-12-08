import { describe, it, expect } from 'vitest'
import { PEOPLE, ROUNDS, favorite } from './rounds.js'

describe('missives : données', () => {
  it('15 personnes aux prénoms distincts, sans adresse mail', () => {
    expect(PEOPLE).toHaveLength(15)
    expect(new Set(PEOPLE.map((p) => p.name)).size).toBe(15)
    expect(JSON.stringify(PEOPLE)).not.toContain('@')
  })
  it('un titre distinct par personne et par manche, des images pour les films seulement', () => {
    for (const round of Object.keys(ROUNDS)) {
      const items = PEOPLE.map((p) => favorite(p.id, round))
      expect(items.every((i) => i.title && Boolean(i.url) === (round === 'film'))).toBe(true)
      expect(new Set(items.map((i) => i.title)).size).toBe(15)
    }
  })
})

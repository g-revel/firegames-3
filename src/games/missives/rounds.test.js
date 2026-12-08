import { describe, it, expect } from 'vitest'
import { PEOPLE, ROUNDS, favorite } from './rounds.js'

describe('missives : données', () => {
  it('15 personnes aux prénoms distincts, sans adresse mail', () => {
    expect(PEOPLE).toHaveLength(15)
    expect(new Set(PEOPLE.map((p) => p.name)).size).toBe(15)
    expect(JSON.stringify(PEOPLE)).not.toContain('@')
  })
  it('14 joueurs répartis en 4 équipes, Guillaume R. ne joue pas', () => {
    const sizes = {}
    for (const p of PEOPLE.filter((p) => p.plays !== false)) sizes[p.team] = (sizes[p.team] ?? 0) + 1
    expect(sizes).toEqual({ Rudolph: 3, Tornade: 3, Danseur: 4, Comète: 4 })
    expect(PEOPLE.filter((p) => p.plays === false).map((p) => p.name)).toEqual(['Guillaume R.'])
  })
  it('un titre distinct par personne et par manche, des images pour les films seulement', () => {
    for (const round of Object.keys(ROUNDS)) {
      const items = PEOPLE.map((p) => favorite(p.id, round))
      expect(items.every((i) => i.title && Boolean(i.url) === (round === 'film'))).toBe(true)
      expect(new Set(items.map((i) => i.title)).size).toBe(15)
    }
  })
})

import { pickRandom } from './logic.js'

const FIRST_GAP = 70
const LAST_GAP = 380

// Planifie toute l'animation à l'avance : des horaires absolus évitent que les retards s'accumulent,
// et l'intervalle s'allonge progressivement (décélération).
export function rouletteSteps(ids, count, duration, rand = Math.random) {
  const steps = []
  let previous = []
  for (let at = 0; at < duration - LAST_GAP / 2; at += FIRST_GAP + (LAST_GAP - FIRST_GAP) * (at / duration) ** 3) {
    // Évite de rallumer les mêmes cases quand il en reste assez : chaque saut se voit.
    const fresh = ids.filter((id) => !previous.includes(id))
    previous = pickRandom(fresh.length >= count ? fresh : ids, count, rand)
    steps.push({ at: Math.round(at), lit: previous })
  }
  return steps
}

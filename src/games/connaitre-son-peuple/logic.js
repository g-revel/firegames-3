export const TOTAL_RESPONDENTS = 20

// Classement « 1224 » par proximité avec la vraie réponse, puis points :
// 1er +5, 2e +2, dernier −5, avant-dernier −2 (même priorité que BijinTohyo).
// guesses : { playerId: nombre } (seuls les joueurs ayant répondu sont classés).
export function computeDeltas(guesses, trueAnswer) {
  const entries = Object.entries(guesses).map(([id, value]) => ({ id, diff: Math.abs(value - trueAnswer) }))
  const deltas = {}
  const ranks = entries.map((e) => 1 + entries.filter((o) => o.diff < e.diff).length)
  const maxRank = Math.max(0, ...ranks)
  entries.forEach((e, i) => {
    const rank = ranks[i]
    if (rank === 1) deltas[e.id] = 5
    else if (rank === 2) deltas[e.id] = 2
    else if (rank === maxRank) deltas[e.id] = -5
    else if (rank === maxRank - 1) deltas[e.id] = -2
    else deltas[e.id] = 0
  })
  return deltas
}

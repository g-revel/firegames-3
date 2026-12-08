// assignment[personId] = id de la personne dont l'info est affichée sur la carte de personId.
// La carte est correcte quand assignment[id] === id.

// Permutation sans point fixe (dérangement), contrairement à l'original qui pouvait renvoyer la solution.
export function derangement(ids, rand = Math.random) {
  if (ids.length < 2) return Object.fromEntries(ids.map((id) => [id, id]))
  for (;;) {
    const shuffled = [...ids]
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1))
      ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    if (shuffled.every((v, i) => v !== ids[i])) {
      return Object.fromEntries(ids.map((id, i) => [id, shuffled[i]]))
    }
  }
}

export const correctCount = (assignment) =>
  Object.entries(assignment ?? {}).filter(([k, v]) => k === v).length

// Mise à jour multi-chemins échangeant les infos des cartes a et b.
export function swapUpdate(assignment, a, b) {
  if (a === b || !(a in assignment) || !(b in assignment)) return null
  return { [a]: assignment[b], [b]: assignment[a] }
}

// La validation d'un joueur bloque toute son équipe. Retourne l'id du premier membre à avoir validé.
export function teamValidator(boards, roster, team) {
  return Object.entries(boards ?? {})
    .filter(([pid, b]) => b.validated && roster[pid]?.team === team)
    .sort(([, a], [, b]) => (a.validatedAt ?? 0) - (b.validatedAt ?? 0))[0]?.[0] ?? null
}

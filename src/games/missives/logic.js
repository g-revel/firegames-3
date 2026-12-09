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

// Les équipes qui ont placé la bonne réponse sur cette personne, d'après le plateau validé.
export const teamsWhoFound = (boards, roster, teams, personId) =>
  teams.filter((team) => {
    const validator = teamValidator(boards, roster, team)
    return validator !== null && boards[validator].assignment?.[personId] === personId
  })

// Points d'une manche : un par bonne réponse sur le plateau validé, 0 sans validation.
export const roundScores = (boards, roster, teams) =>
  Object.fromEntries(teams.map((team) => {
    const validator = teamValidator(boards, roster, team)
    return [team, validator === null ? 0 : correctCount(boards[validator].assignment)]
  }))

// Classement sur le cumul des manches ; les ex æquo partagent le même rang.
export function ranking(scores, rounds, teams) {
  const rows = teams.map((team) => ({
    team,
    rounds: rounds.map((r) => scores?.[r]?.[team] ?? null),
    total: rounds.reduce((sum, r) => sum + (scores?.[r]?.[team] ?? 0), 0),
  })).sort((a, b) => b.total - a.total)
  return rows.map((row) => ({ ...row, rank: 1 + rows.filter((o) => o.total > row.total).length }))
}

// Points d'une équipe sur toutes les manches enregistrées (repris par Shodo en or).
export const matchingTotal = (scores, team) =>
  Object.values(scores ?? {}).reduce((sum, round) => sum + (round?.[team] ?? 0), 0)

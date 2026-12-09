// Règles de Shodo en or : fonctions pures, sans Firebase.

// Barème des manches qui n'ont pas de règle imposée : tout est ici.
export const POINTS = {
  ranked: { found: 1, rightPlace: 1 },
  number: [5, 3, 2, 1], // écart de 0, 1, 2 ou 3
  set: 1,
  single: 3,
  duo: { found: 1, count: [3, 1] }, // par techno trouvée, puis nombre exact ou à 1 près
}

// Nombre de champs texte à remplir selon la manche.
export const fieldCount = (round) => ({ ranked: round.answers.length, set: round.answers.length, single: 1, duo: 2 }[round.type] ?? 0)

// Comparaison souple : ni accents, ni casse, ni ponctuation, ni pluriel final.
export const normalize = (text) =>
  String(text ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]/g, '').replace(/s$/, '')

function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    }
    row = next
  }
  return row[b.length]
}

// Index de la réponse attendue, ou -1. Une faute de frappe est tolérée sur les mots assez longs.
export function matchAnswer(round, text) {
  const given = normalize(text)
  if (!given) return -1
  const names = round.answers.map((a) => [a.label, ...(a.aliases ?? [])].map(normalize))
  const exact = names.findIndex((list) => list.includes(given))
  if (exact >= 0) return exact
  return names.findIndex((list) => list.some((n) => {
    const tolerance = n.length >= 10 ? 2 : n.length >= 5 ? 1 : 0
    return tolerance > 0 && distance(given, n) <= tolerance
  }))
}

// Les réponses écrites sont relues par l'organisateur ; nombres et classements se corrigent seuls.
export const isTextRound = (round) => fieldCount(round) > 0

// Équipes dont la réponse attend encore la validation de l'organisateur.
export const toJudge = (round, game, teams) =>
  isTextRound(round)
    ? teams.filter((team) => game?.answers?.[round.id]?.[team]?.submitted && !game?.judged?.[round.id]?.[team])
    : []

// Réponse attendue retenue pour chaque champ : la correction de l'organisateur prime,
// et une même réponse ne compte qu'une fois.
export function matches(round, answer, overrides) {
  const used = new Set()
  return Array.from({ length: fieldCount(round) }, (_, i) => {
    const forced = overrides?.[`a${i}`]
    const m = forced ?? matchAnswer(round, answer?.values?.[i])
    if (m < 0 || used.has(m)) return -1
    used.add(m)
    return m
  })
}

// Une place est juste si la réponse a le nombre de citations attendu à ce rang (les ex æquo s'échangent).
export function rightPlace(round, index, match) {
  if (match < 0) return false
  const expected = round.answers.map((a) => a.count).sort((a, b) => b - a)
  return round.answers[match].count === expected[index]
}

// Plus longue suite déjà bien ordonnée : 8 moins le nombre de réponses à retirer.
export function orderScore(round, order) {
  const counts = (order ?? []).map((i) => round.answers[i].count)
  const best = []
  counts.forEach((c, i) => {
    best[i] = 1 + Math.max(0, ...counts.slice(0, i).map((prev, j) => (prev >= c ? best[j] : 0)))
  })
  return Math.max(0, ...best)
}

export function roundScore(round, answer, overrides) {
  if (!answer?.submitted) return 0
  if (round.type === 'number') return POINTS.number[Math.abs(answer.values[0] - round.solution)] ?? 0
  if (round.type === 'order') return orderScore(round, answer.values)

  const found = matches(round, answer, overrides)
  const hits = found.filter((m) => m >= 0)
  if (round.type === 'set') return hits.length * POINTS.set
  if (round.type === 'single') return hits.length * POINTS.single
  if (round.type === 'ranked') {
    return hits.length * POINTS.ranked.found + found.filter((m, i) => rightPlace(round, i, m)).length * POINTS.ranked.rightPlace
  }
  // Un nombre non rempli vaut -1 : il ne rapporte rien.
  const countPoints = found.reduce((sum, m, i) => {
    const given = Number(answer.counts?.[i] ?? -1)
    return m >= 0 && given >= 0 ? sum + (POINTS.duo.count[Math.abs(given - round.answers[m].count)] ?? 0) : sum
  }, 0)
  return hits.length * POINTS.duo.found + countPoints
}

// Total d'une équipe sur les manches dont les points ont été affichés.
export const teamTotal = (rounds, game, team) =>
  rounds.reduce((sum, r) => sum + (game?.scored?.[r.id] ? roundScore(r, game.answers?.[r.id]?.[team], game.overrides?.[r.id]?.[team]) : 0), 0)

// Réponses du plateau, de la plus citée à la moins citée. On les révèle en partant du bas.
export const board = (round) => round.answers.map((a, i) => ({ ...a, i })).sort((a, b) => b.count - a.count)

const plural = (n) => (n > 1 ? 's' : '')

// Explication orale du barème d'une manche, et points maximum, calculés à partir de POINTS.
export function scoringRule(round) {
  const n = round.answers.length
  const { ranked, duo } = POINTS
  switch (round.type) {
    case 'number': {
      const [exact, ...others] = POINTS.number
      const gaps = others.map((p, i) => `${p} point${plural(p)} à ${i + 1} d'écart`).join(', ')
      return { text: `${exact} points si le nombre est exact, ${gaps}.`, max: exact }
    }
    case 'order':
      return { text: `Un point par réponse bien ordonnée : on retient la plus longue suite correctement classée (${n} réponses).`, max: n }
    case 'set':
      return { text: `${POINTS.set} point par bonne réponse, sans ordre.`, max: n * POINTS.set }
    case 'single':
      return { text: `${POINTS.single} points pour la bonne réponse.`, max: POINTS.single }
    case 'duo':
      return {
        text: `${duo.found} point par techno trouvée, plus ${duo.count[0]} points si le nombre de citations est exact (${duo.count[1]} point à 1 près).`,
        max: 2 * (duo.found + duo.count[0]),
      }
    default:
      return {
        text: `${ranked.found} point par réponse trouvée, plus ${ranked.rightPlace} point si elle est à la bonne place.`,
        max: n * (ranked.found + ranked.rightPlace),
      }
  }
}

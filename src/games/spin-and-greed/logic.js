// Points du thème : `q1` = une bonne réponse puis stop, `q2` = les deux bonnes réponses.
export const SCORING = {
  normal: { q1: 1, q2: 3 },
  joker: { q1: 2, q2: 4 },
}

export const TEAM_COUNT = 4

export const initialState = () => ({
  phase: 'spin', // spin | pick | q1 | a1 | offer | q2 | a2 | result | end
  teams: ['Rudolph', 'Tornade', 'Danseur', 'Comète'],
  scores: [0, 0, 0, 0],
  done: {}, // themeId -> index de l'équipe qui l'a joué
  jokers: [],
  round: 1,
  turn: 0, // équipe qui joue
  played: 0, // questions jouées dans la manche
  current: null, // themeId ouvert
  gain: null, // points gagnés sur le dernier thème
  spinId: null,
  snow: true, // neige sur l'écran host
})

// Firebase supprime les objets et tableaux vides : on les restaure.
export const normalize = (state) => ({ ...initialState(), ...state })

export const pointsFor = (level, isJoker) => SCORING[isJoker ? 'joker' : 'normal'][level]

// Un quart des thèmes restants : 4, puis 3, 2 et 1.
export const jokerCount = (remaining) => Math.ceil(remaining / TEAM_COUNT)

export function pickRandom(list, count, rand = Math.random) {
  const pool = [...list]
  return Array.from({ length: Math.min(count, pool.length) }, () =>
    pool.splice(Math.floor(rand() * pool.length), 1)[0])
}

function finish(state, gain) {
  const scores = state.scores.map((s, i) => (i === state.turn ? s + gain : s))
  return { ...state, phase: 'result', gain, scores, done: { ...state.done, [state.current]: state.turn } }
}

function transition(state, action, themeIds, rand) {
  const { phase } = state
  const isJoker = state.jokers?.includes(state.current)
  switch (action.type) {
    case 'spin': {
      if (phase !== 'spin') return null
      const remaining = themeIds.filter((id) => !(id in state.done))
      const jokers = pickRandom(remaining, jokerCount(remaining.length), rand)
      return { ...state, phase: 'pick', jokers, spinId: action.spinId }
    }
    case 'open':
      if (phase !== 'pick' || !themeIds.includes(action.id) || action.id in state.done) return null
      return { ...state, phase: 'q1', current: action.id, gain: null }
    case 'cancel':
      return phase === 'q1' ? { ...state, phase: 'pick', current: null } : null
    case 'reveal':
      if (phase === 'q1') return { ...state, phase: 'a1' }
      return phase === 'q2' ? { ...state, phase: 'a2' } : null
    case 'judge':
      if (phase === 'a1') return action.correct ? { ...state, phase: 'offer' } : finish(state, 0)
      if (phase === 'a2') return finish(state, action.correct ? pointsFor('q2', isJoker) : 0)
      return null
    case 'greed':
      if (phase !== 'offer') return null
      return action.take ? { ...state, phase: 'q2' } : finish(state, pointsFor('q1', isJoker))
    case 'close': {
      if (phase !== 'result') return null
      const next = { ...state, current: null, gain: null, turn: (state.turn + 1) % TEAM_COUNT, played: state.played + 1 }
      if (themeIds.every((id) => id in state.done)) return { ...next, phase: 'end', jokers: [] }
      if (next.played < TEAM_COUNT) return { ...next, phase: 'pick' }
      // Le premier joueur tourne : l'équipe 1 ouvre la manche 1, l'équipe 2 la manche 2, etc.
      const round = state.round + 1
      return { ...next, phase: 'spin', played: 0, round, turn: (round - 1) % TEAM_COUNT, jokers: [] }
    }
    default:
      return null
  }
}

// Applique une action de l'organisateur. Une action invalide (double clic…) ne change rien.
// `prev` mémorise l'état précédent pour annuler une erreur de manipulation.
export function reduce(raw, action, themeIds, rand = Math.random) {
  const state = normalize(raw)
  // La neige est un réglage d'affichage : ni annulable, ni touchée par une annulation.
  if (action.type === 'snow') return { ...state, snow: !state.snow }
  if (action.type === 'undo') return state.prev ? { ...JSON.parse(state.prev), snow: state.snow } : state
  if (action.type === 'rename') {
    return { ...state, teams: state.teams.map((t, i) => (i === action.index ? action.name : t)) }
  }
  if (action.type === 'turn') {
    return state.phase === 'spin' || state.phase === 'pick' ? { ...state, turn: action.index } : state
  }
  const next = transition(state, action, themeIds, rand)
  if (!next) return state
  const snapshot = { ...state }
  delete snapshot.prev // un seul niveau d'annulation
  return { ...next, prev: JSON.stringify(snapshot) }
}

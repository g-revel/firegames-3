import { ref, set, update, remove } from 'firebase/database'
import { db } from '../../firebase.js'
import { useNode, connectedIds } from '../../lib/hooks.js'
import { TeamDot } from '../../components/Common.jsx'
import data from './data.json'
import { computeDeltas, TOTAL_RESPONDENTS } from './logic.js'
import { ROOM } from '../../lib/room.js'

const questions = data.questions

export default function CspAdmin({ roster, players }) {
  const base = `${ROOM}/games/csp`
  const [state] = useNode(`${base}/state`)
  const [guesses] = useNode(`${base}/guesses`)
  const [scores] = useNode(`${base}/scores`)
  const phase = state?.phase ?? 'lobby'
  const qi = state?.questionIndex ?? 0
  const submitted = Object.entries(guesses ?? {}).filter(([, g]) => g.submitted)
  const connected = connectedIds(players)

  const setState = (patch) => update(ref(db, `${base}/state`), patch)
  const questionState = (i) => ({
    phase: 'collecting',
    questionIndex: i,
    questionText: questions[i].text,
    totalQuestions: questions.length,
    totalRespondents: TOTAL_RESPONDENTS,
    trueAnswer: null,
    pointsApplied: false,
  })

  async function start() {
    await remove(ref(db, `${base}/guesses`))
    await set(ref(db, `${base}/scores`), Object.fromEntries(connected.map((p) => [p, { total: 0, roundDelta: 0 }])))
    await set(ref(db, `${base}/state`), questionState(0))
  }
  function revealPlayers() {
    if (submitted.length < connected.length && !window.confirm(`Il manque ${connected.length - submitted.length} réponse(s). Révéler quand même ?`)) return
    return setState({ phase: 'players_revealed' })
  }
  const revealAnswer = () => setState({ phase: 'answer_revealed', trueAnswer: questions[qi].yes_count })
  async function applyPoints() {
    const deltas = computeDeltas(
      Object.fromEntries(submitted.map(([id, g]) => [id, g.value])),
      questions[qi].yes_count,
    )
    const next = {}
    for (const id of new Set([...Object.keys(scores ?? {}), ...Object.keys(deltas)])) {
      next[id] = { total: (scores?.[id]?.total ?? 0) + (deltas[id] ?? 0), roundDelta: deltas[id] ?? 0 }
    }
    await update(ref(db, `${base}/scores`), next)
    await setState({ pointsApplied: true })
  }
  async function nextQuestion() {
    await remove(ref(db, `${base}/guesses`))
    const zero = Object.fromEntries(Object.entries(scores ?? {}).map(([id, s]) => [id, { ...s, roundDelta: 0 }]))
    await update(ref(db, `${base}/scores`), zero)
    if (qi + 1 >= questions.length) await setState({ phase: 'finished', trueAnswer: null })
    else await set(ref(db, `${base}/state`), questionState(qi + 1))
  }
  const reset = async () => {
    if (window.confirm('Tout réinitialiser, scores compris ?')) await remove(ref(db, base))
  }

  const rows = Object.keys({ ...scores, ...guesses })
    .map((id) => ({ id, ...roster[id], guess: guesses?.[id], score: scores?.[id] }))
    .filter((r) => r.name)
    .sort((a, b) => (b.score?.total ?? 0) - (a.score?.total ?? 0) || a.name.localeCompare(b.name))

  return (
    <section className="card">
      <h3>Connaître son peuple</h3>
      {phase !== 'lobby' && phase !== 'finished' && (
        <p>
          Question {qi + 1} / {questions.length} — {submitted.length} / {connected.length} réponses
          <br /><em>{questions[qi].text}</em> <strong>(réponse : {questions[qi].yes_count})</strong>
        </p>
      )}
      {phase === 'finished' && <p><strong>Partie terminée</strong></p>}
      <div className="row">
        <button onClick={start} disabled={phase !== 'lobby' && phase !== 'finished'}>Démarrer</button>
        <button onClick={revealPlayers} disabled={phase !== 'collecting'}>Révéler les réponses</button>
        <button onClick={revealAnswer} disabled={phase !== 'players_revealed'}>Révéler la réponse</button>
        <button onClick={applyPoints} disabled={phase !== 'answer_revealed' || state?.pointsApplied}>Appliquer les points</button>
        <button onClick={nextQuestion} disabled={phase !== 'answer_revealed' || !state?.pointsApplied}>Question suivante</button>
        <button className="ghost" onClick={reset}>Réinitialiser</button>
      </div>
      {rows.length > 0 && (
        <table>
          <thead><tr><th>Joueur</th><th>Réponse</th><th>Score</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td><TeamDot team={r.team} />{r.name}</td>
                <td>{r.guess?.submitted ? r.guess.value : <span className="muted">en attente</span>}</td>
                <td>{r.score?.total ?? 0}{r.score?.roundDelta ? ` (${r.score.roundDelta > 0 ? '+' : ''}${r.score.roundDelta})` : ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}

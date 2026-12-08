import { ref, runTransaction, set } from 'firebase/database'
import { db } from '../../firebase.js'
import { useNode } from '../../lib/hooks.js'
import { initialState, normalize, reduce, pointsFor } from './logic.js'
import { THEMES, THEME_IDS, getTheme } from './theme.js'
import { useSpinning } from './useSpinning.js'
import { REINDEER } from './reindeer/index.js'
import './style.css'
import { ROOM } from '../../lib/room.js'

export default function SpinAndGreedAdmin() {
  const path = `${ROOM}/games/greed/state`
  const [state, loaded] = useNode(path)
  if (!loaded) return null
  const dispatch = (action) => runTransaction(ref(db, path), (cur) => reduce(cur, action, THEME_IDS))
  const reset = () => {
    if (!window.confirm('Remettre à zéro la grille et les scores ?')) return
    const { teams, snow } = normalize(state)
    set(ref(db, path), { ...initialState(), teams, snow })
  }
  return <Controls state={normalize(state)} dispatch={dispatch} reset={reset} />
}

function Controls({ state, dispatch, reset }) {
  const spinning = useSpinning(state)
  const { phase } = state
  const theme = state.current ? getTheme(state.current) : null
  const joker = state.jokers?.includes(state.current)
  const canChooseTeam = phase === 'spin' || phase === 'pick'

  return (
    <section className="card">
      <h3>Spin and Greed – manche {state.round}</h3>

      <div className="sg-admin-teams">
        {state.teams.map((name, i) => (
          <div key={i} className={i === state.turn ? 'active' : ''}>
            <img src={REINDEER[i]} alt="" />
            <input value={name} aria-label={`Nom de l'équipe ${i + 1}`} onChange={(e) => dispatch({ type: 'rename', index: i, name: e.target.value })} />
            <strong>{state.scores[i]} pts</strong>
            <button className="small ghost" disabled={!canChooseTeam || i === state.turn} onClick={() => dispatch({ type: 'turn', index: i })}>
              {i === state.turn ? 'Joue' : 'Donner la main'}
            </button>
          </div>
        ))}
      </div>

      {phase === 'spin' && (
        <button className="primary wide" onClick={() => dispatch({ type: 'spin', spinId: Date.now() })}>🎰 Actionner la manivelle</button>
      )}
      {phase === 'pick' && <p>{spinning ? 'Tirage en cours…' : `Choisis le thème annoncé par ${state.teams[state.turn]}.`}</p>}
      {phase === 'end' && <p>Partie terminée, le classement est affiché.</p>}

      {theme && (
        <div className="card">
          <strong>{theme.name}{joker ? ' ⭐ joker' : ''} – {state.teams[state.turn]}</strong>
          {['q1', 'a1'].includes(phase) && <Question title="Question 1" q={theme.q1} />}
          {['offer', 'q2', 'a2'].includes(phase) && <Question title={`Question 2 : ${theme.q2.name}`} q={theme.q2} hidden={phase === 'offer'} />}
          <div className="row">
            {(phase === 'q1' || phase === 'q2') && <button className="primary" onClick={() => dispatch({ type: 'reveal' })}>Afficher la réponse</button>}
            {phase === 'q1' && <button className="ghost" onClick={() => dispatch({ type: 'cancel' })}>Fermer (erreur de case)</button>}
            {(phase === 'a1' || phase === 'a2') && (
              <>
                <button className="sg-good" onClick={() => dispatch({ type: 'judge', correct: true })}>✔ Bonne réponse</button>
                <button className="sg-bad" onClick={() => dispatch({ type: 'judge', correct: false })}>✘ Mauvaise réponse</button>
              </>
            )}
            {phase === 'offer' && (
              <>
                <button className="primary" onClick={() => dispatch({ type: 'greed', take: true })}>Greed ! ({pointsFor('q2', joker)} pts ou rien)</button>
                <button onClick={() => dispatch({ type: 'greed', take: false })}>Stop (+{pointsFor('q1', joker)})</button>
              </>
            )}
            {phase === 'result' && (
              <>
                <span>+{state.gain} point(s)</span>
                <button className="primary" onClick={() => dispatch({ type: 'close' })}>Fermer et continuer</button>
              </>
            )}
          </div>
        </div>
      )}

      <div className="sg-admin-grid">
        {THEMES.map((t, i) => (
          <button
            key={t.id}
            className={`${state.jokers?.includes(t.id) && !spinning && !(t.id in state.done) ? 'gold' : ''} ${state.current === t.id ? 'selected' : ''}`}
            disabled={phase !== 'pick' || spinning || t.id in state.done}
            onClick={() => dispatch({ type: 'open', id: t.id })}
          >
            <b>{i + 1}</b>
            <span>{t.name}</span>
          </button>
        ))}
      </div>

      <div className="row">
        <button className="ghost" disabled={!state.prev} onClick={() => dispatch({ type: 'undo' })}>↶ Annuler la dernière action</button>
        <button className="ghost" onClick={() => dispatch({ type: 'snow' })}>
          {state.snow ? '❄️ Désactiver la neige' : '❄️ Activer la neige'}
        </button>
        <button className="ghost" onClick={reset}>Réinitialiser</button>
      </div>
    </section>
  )
}

function Question({ title, q, hidden }) {
  return (
    <div>
      <p className="muted">{title}{hidden ? ' (pas encore affichée)' : ''}</p>
      <p>{q.question}</p>
      <p className="muted">Réponse : {q.answer}</p>
    </div>
  )
}

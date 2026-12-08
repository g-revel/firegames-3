import { useState } from 'react'
import { ref, set } from 'firebase/database'
import { db } from '../../firebase.js'
import { useNode } from '../../lib/hooks.js'
import { ROOM } from '../../lib/room.js'

export default function CspPlayer({ pid }) {
  const base = `${ROOM}/games/csp`
  const [state] = useNode(`${base}/state`)
  const [guess] = useNode(`${base}/guesses/${pid}`)
  const [score] = useNode(`${base}/scores/${pid}`)
  // La sélection est liée à la question : elle repart à vide à chaque nouvelle question.
  const [pick, setPick] = useState({ q: -1, value: null })

  if (!state || state.phase === 'lobby') return <p className="muted center">En attente du lancement…</p>
  if (state.phase === 'finished') {
    return <div className="center"><h2>Partie terminée</h2><div className="big-number">{score?.total ?? 0}<small>points</small></div></div>
  }
  const selected = pick.q === state.questionIndex ? pick.value : null
  const submitted = !!guess?.submitted

  return (
    <div>
      <p className="muted">Question {state.questionIndex + 1} / {state.totalQuestions}</p>
      <h2 className="question">{state.questionText}</h2>
      <p className="muted">Combien de personnes sur {state.totalRespondents} ont répondu « oui » ?</p>
      {submitted ? (
        <div className="center">
          <div className="big-number dim">{guess.value}</div>
          <p>{state.phase === 'collecting' ? 'En attente des autres joueurs…' : 'Réponse verrouillée'}</p>
        </div>
      ) : state.phase === 'collecting' ? (
        <>
          <div className="num-grid">
            {Array.from({ length: state.totalRespondents + 1 }, (_, n) => (
              <button key={n} className={selected === n ? 'selected' : ''} onClick={() => setPick({ q: state.questionIndex, value: n })}>{n}</button>
            ))}
          </div>
          <button
            className="primary wide"
            disabled={selected === null}
            onClick={() => set(ref(db, `${base}/guesses/${pid}`), { value: selected, submitted: true })}
          >
            Confirmer {selected !== null && selected}
          </button>
        </>
      ) : (
        <p className="center muted">Les réponses sont closes.</p>
      )}
    </div>
  )
}

import { useState } from 'react'
import { ref, set, remove, runTransaction } from 'firebase/database'
import { db } from '../../firebase.js'
import { fieldCount } from './logic.js'
import { useGame, BASE, ROUNDS } from './useGame.js'
import './style.css'

export default function ShodoPlayer({ roster, pid }) {
  const { game, phase, index, round } = useGame()
  const team = roster[pid]?.team
  const referent = game?.referents?.[team]
  const answer = game?.answers?.[round.id]?.[team]

  if (phase === 'lobby') return <p className="muted center">En attente du lancement…</p>
  if (phase === 'end') return <p className="center">Partie terminée : regardez l&apos;écran !</p>

  const mine = referent === pid
  const claim = () => runTransaction(ref(db, `${BASE}/referents/${team}`), (cur) => cur ?? pid)

  return (
    <div className="so-player">
      <p className="muted">Manche {index + 1} / {ROUNDS.length} · {team}</p>
      {round.type === 'number'
        ? <h2 className="question">La question est affichée à l&apos;écran.</h2>
        : <h2 className="question">{round.question}</h2>}
      <p>{round.instruction}</p>
      {round.hint && <p className="so-hint">{round.hint}</p>}

      {!referent && (
        <>
          <p className="muted">Une seule personne répond pour l&apos;équipe.</p>
          <button className="primary wide" onClick={claim}>Je réponds pour mon équipe</button>
        </>
      )}
      {referent && !mine && (
        <p className="center">
          <strong>{roster[referent]?.name}</strong> répond pour votre équipe.
          <br /><span className="muted">{answer?.submitted ? 'Réponse validée.' : 'Soufflez-lui vos idées !'}</span>
        </p>
      )}
      {mine && answer?.submitted && (
        <p className="center"><strong>Réponse validée.</strong><br /><span className="muted">Regardez l&apos;écran.</span></p>
      )}
      {mine && !answer?.submitted && phase === 'answer' && (
        <>
          <Form key={round.id} round={round} previous={answer} onSubmit={(value) => set(ref(db, `${BASE}/answers/${round.id}/${team}`), { ...value, submitted: true })} />
          <button className="ghost wide" onClick={() => remove(ref(db, `${BASE}/referents/${team}`))}>Laisser un·e autre répondre</button>
        </>
      )}
      {mine && !answer?.submitted && phase !== 'answer' && <p className="center muted">Les réponses sont closes.</p>}
    </div>
  )
}

// Saisie de la manche. `previous` pré-remplit quand l'organisateur rouvre une réponse.
function Form({ round, previous, onSubmit }) {
  if (round.type === 'number') return <NumberForm round={round} previous={previous} onSubmit={onSubmit} />
  if (round.type === 'order') return <OrderForm round={round} previous={previous} onSubmit={onSubmit} />
  return <TextForm round={round} previous={previous} onSubmit={onSubmit} />
}

function NumberForm({ round, previous, onSubmit }) {
  const [value, setValue] = useState(previous?.values?.[0] ?? null)
  return (
    <>
      <div className="num-grid">
        {Array.from({ length: round.max + 1 }, (_, n) => (
          <button key={n} className={value === n ? 'selected' : ''} onClick={() => setValue(n)}>{n}</button>
        ))}
      </div>
      <button className="primary wide" disabled={value === null} onClick={() => onSubmit({ values: [value] })}>
        Valider {value}
      </button>
    </>
  )
}

function OrderForm({ round, previous, onSubmit }) {
  // Ordre de départ alphabétique, pour ne rien laisser deviner.
  const [order, setOrder] = useState(() => previous?.values
    ?? round.answers.map((_, i) => i).sort((a, b) => round.answers[a].label.localeCompare(round.answers[b].label)))

  function move(from, step) {
    const next = [...order]
    ;[next[from], next[from + step]] = [next[from + step], next[from]]
    setOrder(next)
  }

  return (
    <>
      <ol className="so-order">
        {order.map((id, i) => (
          <li key={id}>
            <b>{i + 1}</b>
            <span>{round.answers[id].label}</span>
            <button disabled={i === 0} onClick={() => move(i, -1)} aria-label="Monter">▲</button>
            <button disabled={i === order.length - 1} onClick={() => move(i, 1)} aria-label="Descendre">▼</button>
          </li>
        ))}
      </ol>
      <button className="primary wide" onClick={() => onSubmit({ values: order })}>Valider ce classement</button>
    </>
  )
}

function TextForm({ round, previous, onSubmit }) {
  const size = fieldCount(round)
  const [values, setValues] = useState(() => Array.from({ length: size }, (_, i) => previous?.values?.[i] ?? ''))
  const [counts, setCounts] = useState(() => Array.from({ length: size }, (_, i) => previous?.counts?.[i] ?? ''))
  const duo = round.type === 'duo'
  const change = (list, setList, i, v) => setList(list.map((old, j) => (j === i ? v : old)))

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit(duo ? { values, counts: counts.map((c) => (c === '' ? -1 : Number(c))) } : { values })
      }}
    >
      {values.map((v, i) => (
        <div key={i} className="so-field">
          {size > 1 && <b>{i + 1}</b>}
          <input value={v} maxLength={60} placeholder="Réponse" autoComplete="off" onChange={(e) => change(values, setValues, i, e.target.value)} />
          {duo && (
            <input className="so-count" type="number" inputMode="numeric" min="0" max="99" value={counts[i]} placeholder="Fois" onChange={(e) => change(counts, setCounts, i, e.target.value)} />
          )}
        </div>
      ))}
      <button className="primary wide" disabled={values.every((v) => !v.trim())}>Valider pour mon équipe</button>
    </form>
  )
}

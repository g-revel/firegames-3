import { useEffect, useState } from 'react'
import { ref, set, update, serverTimestamp } from 'firebase/database'
import { db } from '../../firebase.js'
import { useNode } from '../../lib/hooks.js'
import { derangement, swapUpdate, teamValidator } from './logic.js'
import { ROUNDS, roundKey, favorite } from './rounds.js'
import './style.css'
import { ROOM } from '../../lib/room.js'

export default function MissivesPlayer({ roster, pid }) {
  const base = `${ROOM}/games/missives`
  const [state] = useNode(`${base}/state`)
  const [board, loaded] = useNode(`${base}/boards/${pid}`)
  const [boards] = useNode(`${base}/boards`)
  const [selected, setSelected] = useState(null)
  const playing = state?.phase === 'playing'

  // Joueur arrivé en cours de partie : il se crée son plateau.
  useEffect(() => {
    if (playing && loaded && !board) {
      set(ref(db, `${base}/boards/${pid}`), { assignment: derangement(Object.keys(roster)), validated: false })
    }
  }, [playing, loaded, board, base, pid, roster])

  if (!playing || !board) return <p className="muted center">En attente du lancement…</p>

  const validator = teamValidator(boards, roster, roster[pid]?.team)
  const revealing = state.revealed != null
  const locked = revealing || !!board.validated || validator !== null
  const round = roundKey(state)
  const slots = Object.keys(roster)
    .sort((a, b) => roster[a].name.localeCompare(roster[b].name))

  function tap(id) {
    if (locked) return
    if (selected === null) return setSelected(id)
    if (selected === id) return setSelected(null)
    const up = swapUpdate(board.assignment, selected, id)
    if (up) {
      update(ref(db, `${base}/boards/${pid}/assignment`), up)
    }
    setSelected(null)
  }

  return (
    <div>
      <p className="muted">Touche deux cartes pour les échanger : chaque personne doit avoir son {ROUNDS[round].favorite}.</p>
      <div className={`mis-grid ${round}`}>
        {slots.map((id) => {
          const item = favorite(board.assignment[id], round)
          return (
            <button
              key={id}
              className={`mis-card ${selected === id ? 'selected' : ''} ${locked ? 'locked' : ''}`}
              onClick={() => tap(id)}
            >
              <strong>{roster[id].name}</strong>
              {item?.url && <img src={item.url} alt="" />}
              <span>{item?.title}</span>
            </button>
          )
        })}
      </div>
      {revealing ? (
        <p className="center">Les réponses s&apos;affichent à l&apos;écran !</p>
      ) : locked ? (
        <p className="center">
          {validator && validator !== pid ? `${roster[validator].name} a validé pour ton équipe.` : 'Réponse validée pour ton équipe.'}
          <br /><span className="muted">En attente des autres équipes…</span>
        </p>
      ) : (
        <>
          <button className="primary wide" onClick={() => update(ref(db, `${base}/boards/${pid}`), { validated: true, validatedAt: serverTimestamp() })}>
            Valider pour mon équipe
          </button>
          <p className="center muted">La validation bloque les réponses de toute l&apos;équipe.</p>
        </>
      )}
    </div>
  )
}

import { useEffect, useState } from 'react'
import { ref, set, update } from 'firebase/database'
import { db } from '../../firebase.js'
import { useNode } from '../../lib/hooks.js'
import { derangement, swapUpdate } from './logic.js'
import { ROOM } from '../../lib/room.js'

export default function MissivesPlayer({ roster, pid }) {
  const base = `${ROOM}/games/missives`
  const [state] = useNode(`${base}/state`)
  const [board, loaded] = useNode(`${base}/boards/${pid}`)
  const [selected, setSelected] = useState(null)
  const playing = state?.phase === 'playing'

  // Joueur arrivé en cours de partie : il se crée son plateau.
  useEffect(() => {
    if (playing && loaded && !board) {
      set(ref(db, `${base}/boards/${pid}`), { assignment: derangement(Object.keys(roster)), validated: false })
    }
  }, [playing, loaded, board, base, pid, roster])

  if (!playing || !board) return <p className="muted center">En attente du lancement…</p>

  const locked = !!board.validated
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
      <p className="muted">Touche deux cartes pour échanger leurs infos : chaque personne doit avoir la sienne.</p>
      <div className="slots">
        {slots.map((id) => (
          <button
            key={id}
            className={`slot ${selected === id ? 'selected' : ''} ${locked ? 'locked' : ''}`}
            onClick={() => tap(id)}
          >
            <strong>{roster[id].name}</strong>
            <span>{roster[board.assignment[id]]?.info}</span>
          </button>
        ))}
      </div>
      {locked ? (
        <p className="center">En attente des autres joueurs…</p>
      ) : (
        <button className="primary wide" onClick={() => update(ref(db, `${base}/boards/${pid}`), { validated: true })}>
          Valider
        </button>
      )}
    </div>
  )
}

import { ref, set, update, remove } from 'firebase/database'
import { db } from '../../firebase.js'
import { useNode, connectedIds } from '../../lib/hooks.js'
import { TeamDot } from '../../components/Common.jsx'
import { derangement, correctCount } from './logic.js'
import { ROOM } from '../../lib/room.js'
import { ROUNDS, roundKey } from './rounds.js'

export default function MissivesAdmin({ roster, players }) {
  const base = `${ROOM}/games/missives`
  const [state] = useNode(`${base}/state`)
  const [boards] = useNode(`${base}/boards`)
  const phase = state?.phase ?? 'lobby'

  async function start(round) {
    const ids = Object.keys(roster)
    await remove(ref(db, `${base}/boards`))
    const connected = connectedIds(players)
    const entries = Object.fromEntries(
      connected.map((pid) => [pid, { assignment: derangement(ids), validated: false }]),
    )
    await set(ref(db, `${base}/boards`), entries)
    await set(ref(db, `${base}/state`), { phase: 'playing', round })
  }
  async function reset() {
    await remove(ref(db, `${base}/boards`))
    await set(ref(db, `${base}/state`), { phase: 'lobby' })
  }
  const unlock = (pid) => update(ref(db, `${base}/boards/${pid}`), { validated: false })

  const total = Object.keys(roster).length
  const rows = Object.entries(boards ?? {})
    .map(([pid, b]) => ({ pid, ...roster[pid], correct: correctCount(b.assignment), validated: !!b.validated }))
    .sort((a, b) => b.correct - a.correct || a.name.localeCompare(b.name))

  return (
    <section className="card">
      <h3>Les Missives secrètes</h3>
      <div className="row">
        {Object.entries(ROUNDS).map(([key, r]) => {
          const current = phase === 'playing' && roundKey(state) === key
          return (
            <button key={key} className={current ? 'primary' : ''} onClick={() => start(key)}>
              {current ? 'Relancer' : 'Démarrer'} : {r.label}
            </button>
          )
        })}
        <button className="ghost" onClick={reset}>Réinitialiser</button>
      </div>
      {phase === 'playing' && (
        <table>
          <thead><tr><th>Joueur</th><th>Score</th><th>État</th><th /></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.pid}>
                <td><TeamDot team={r.team} />{r.name}</td>
                <td>{r.correct} / {total}</td>
                <td>{r.validated ? 'Terminé' : 'En cours'}</td>
                <td>{r.validated && <button className="small ghost" onClick={() => unlock(r.pid)}>Annuler la validation</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}

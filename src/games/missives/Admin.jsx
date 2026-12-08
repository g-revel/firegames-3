import { ref, set, update, remove } from 'firebase/database'
import { db } from '../../firebase.js'
import { useNode, connectedIds } from '../../lib/hooks.js'
import { derangement, correctCount, teamValidator } from './logic.js'
import { ROOM, TEAMS, teamColor } from '../../lib/room.js'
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
  // Débloque l'équipe : annule toutes les validations de ses membres.
  const unlock = (team) =>
    update(ref(db, `${base}/boards`), Object.fromEntries(
      Object.keys(boards ?? {}).filter((pid) => roster[pid]?.team === team).map((pid) => [`${pid}/validated`, false]),
    ))

  const total = Object.keys(roster).length
  const teams = TEAMS.map((team) => ({
    team,
    validator: teamValidator(boards, roster, team),
    rows: Object.entries(boards ?? {})
      .filter(([pid]) => roster[pid]?.team === team)
      .map(([pid, b]) => ({ pid, name: roster[pid].name, correct: correctCount(b.assignment) }))
      .sort((a, b) => b.correct - a.correct || a.name.localeCompare(b.name)),
  }))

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
        <div className="team-boxes">
          {teams.map(({ team, validator, rows }) => (
            <div key={team} className="team-box" style={{ '--team': teamColor(team) }}>
              <h4>{team}</h4>
              <p className="muted">
                {validator
                  ? <>Validé par <strong>{roster[validator].name}</strong> : <strong>{correctCount(boards[validator].assignment)} / {total}</strong></>
                  : 'En cours'}
              </p>
              {rows.length === 0 && <p className="muted">Personne n&apos;a rejoint</p>}
              {rows.map((r) => (
                <div key={r.pid} className={`team-line ${r.pid === validator ? 'validator' : ''}`}>
                  <span>{r.pid === validator ? '✔ ' : ''}{r.name}</span>
                  <span>{r.correct} / {total}</span>
                </div>
              ))}
              {validator && <button className="small ghost" onClick={() => unlock(team)}>Annuler la validation</button>}
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

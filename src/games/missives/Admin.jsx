import { ref, set, update, remove } from 'firebase/database'
import { db } from '../../firebase.js'
import { useNode, connectedIds } from '../../lib/hooks.js'
import { derangement, correctCount, teamValidator, roundScores, ranking } from './logic.js'
import { ROOM, TEAMS, teamColor } from '../../lib/room.js'
import { ROUNDS, REVEAL_ORDER, roundKey } from './rounds.js'

export default function MissivesAdmin({ roster, players }) {
  const base = `${ROOM}/games/missives`
  const [state] = useNode(`${base}/state`)
  const [boards] = useNode(`${base}/boards`)
  // Points par manche et par équipe, conservés d'une manche à l'autre.
  const [scores] = useNode(`${base}/scores`)
  const phase = state?.phase ?? 'lobby'

  async function start(round) {
    if (scores?.[round] && !window.confirm(`Les points de la manche ${ROUNDS[round].label} seront effacés. Continuer ?`)) return
    await remove(ref(db, `${base}/scores/${round}`))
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
    if (scores && !window.confirm('Les points des deux manches seront effacés. Continuer ?')) return
    await remove(ref(db, `${base}/scores`))
    await remove(ref(db, `${base}/boards`))
    await set(ref(db, `${base}/state`), { phase: 'lobby' })
  }
  // Débloque l'équipe : annule toutes les validations de ses membres.
  const unlock = (team) =>
    update(ref(db, `${base}/boards`), Object.fromEntries(
      Object.keys(boards ?? {}).filter((pid) => roster[pid]?.team === team).map((pid) => [`${pid}/validated`, false]),
    ))

  // `revealed` absent : l'écran projeté n'affiche pas les réponses.
  const revealed = state?.revealed ?? null
  // Les points de la manche sont enregistrés pendant la révélation, avant que la suivante efface les plateaux.
  const publish = (changes) =>
    update(ref(db, base), {
      [`scores/${roundKey(state)}`]: roundScores(boards, roster, TEAMS),
      ...Object.fromEntries(Object.entries(changes).map(([k, v]) => [`state/${k}`, v])),
    })
  const setRevealed = (n) => publish({ revealed: n })
  const hide = () => update(ref(db, `${base}/state`), { revealed: null, showScores: null })
  const showScores = state?.showScores === true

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
      <h3>Shodo Matching</h3>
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
      <p className="so-rule">
        <strong>Barème :</strong> 1 point par personne bien associée à son artiste ou à son film, soit {total} points au maximum par manche.
        {' '}<span className="muted">Seule la réponse validée de l&apos;équipe compte. Les points des deux manches s&apos;additionnent, puis ceux de Shodo en or s&apos;y ajoutent.</span>
      </p>
      {phase === 'playing' && (
        <div className="row">
          {revealed === null ? (
            <button
              className={teams.every((t) => t.validator) ? 'primary' : ''}
              onClick={() => (teams.every((t) => t.validator) || window.confirm('Toutes les équipes n\'ont pas validé. Révéler quand même ?')) && setRevealed(0)}
            >
              Révéler les réponses à l&apos;écran
            </button>
          ) : (
            <>
              <button className="primary" disabled={revealed >= REVEAL_ORDER.length} onClick={() => setRevealed(revealed + 1)}>
                Révéler la suivante ({revealed} / {REVEAL_ORDER.length})
              </button>
              <button disabled={revealed >= REVEAL_ORDER.length} onClick={() => setRevealed(REVEAL_ORDER.length)}>Tout révéler</button>
              {showScores ? (
                <button onClick={() => publish({ showScores: null })}>Revenir aux réponses</button>
              ) : (
                <button
                  className={revealed >= REVEAL_ORDER.length ? 'primary' : ''}
                  disabled={revealed < REVEAL_ORDER.length}
                  onClick={() => publish({ showScores: true })}
                >
                  Afficher les scores
                </button>
              )}
              <button className="ghost" onClick={hide}>Masquer les réponses</button>
            </>
          )}
        </div>
      )}
      {scores && (
        <p className="muted">
          Cumul : {ranking(scores, Object.keys(ROUNDS), TEAMS).map((r) => `${r.team} ${r.total}`).join(' · ')}
        </p>
      )}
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

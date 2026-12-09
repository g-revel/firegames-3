import { ref, set, update, remove } from 'firebase/database'
import { db } from '../../firebase.js'
import { teamColor, TEAMS } from '../../lib/room.js'
import { board, isTextRound, matches, roundScore, scoringRule, toJudge } from './logic.js'
import { useGame, BASE, ROUNDS } from './useGame.js'
import './style.css'

export default function ShodoAdmin({ roster }) {
  const { game, phase, index, round, revealed, carried, total: grandTotal } = useGame()

  // Équipes qui n'ont pas encore validé leur réponse à cette manche.
  const waiting = () => TEAMS.filter((team) => !game?.answers?.[round.id]?.[team]?.submitted)
  const close = () => {
    const missing = waiting()
    if (missing.length && !window.confirm(`Toutes les équipes n'ont pas validé leur réponse (${missing.join(', ')}). Clore quand même ?`)) return
    return setState({ phase: 'reveal', revealed: 0 })
  }
  const setState = (patch) => update(ref(db, `${BASE}/state`), patch)
  const goTo = (i) => set(ref(db, `${BASE}/state`), { phase: 'answer', round: i, revealed: 0 })
  const showPoints = async () => {
    await set(ref(db, `${BASE}/scored/${round.id}`), true)
    await setState({ phase: 'points' })
  }
  const judge = (teams) =>
    update(ref(db, `${BASE}/judged/${round.id}`), Object.fromEntries(teams.map((team) => [team, true])))
  // La saisie rouverte fera l'objet d'une nouvelle correction : on oublie l'ancienne.
  const reopen = (team) =>
    update(ref(db, BASE), {
      [`answers/${round.id}/${team}/submitted`]: false,
      [`judged/${round.id}/${team}`]: null,
      [`overrides/${round.id}/${team}`]: null,
    })
  async function reset() {
    if (window.confirm('Tout réinitialiser, points de Shodo en or compris ? (ceux de Shodo Matching sont conservés)')) await remove(ref(db, BASE))
  }

  if (phase === 'lobby') {
    return (
      <section className="card">
        <h3>Shodo en or</h3>
        <p className="muted">
          Points repris de Shodo Matching : {TEAMS.map((team) => `${team} ${carried(team)}`).join(' · ')}
        </p>
        <div className="row">
          <button className="primary" onClick={() => goTo(0)}>Démarrer</button>
          <button className="ghost" onClick={reset}>Réinitialiser</button>
        </div>
      </section>
    )
  }

  const total = round.answers.length
  const textRound = isTextRound(round)
  const pending = toJudge(round, game, TEAMS)

  return (
    <section className="card">
      <h3>Shodo en or — manche {index + 1} / {ROUNDS.length}</h3>
      <p><em>{round.question}</em></p>
      <p className="so-rule">
        <strong>Barème :</strong> {scoringRule(round).text} <span className="muted">(maximum {scoringRule(round).max})</span>
      </p>
      <p className="muted">
        {board(round).map((a) => `${a.label} (${a.count})`).join(' · ')}
      </p>

      <div className="row">
        {phase === 'answer' && <button className="primary" onClick={close}>Clore les réponses</button>}
        {phase === 'reveal' && (
          <>
            <button className="primary" disabled={revealed >= total} onClick={() => setState({ revealed: revealed + 1 })}>
              Révéler la suivante ({revealed} / {total})
            </button>
            <button disabled={revealed >= total} onClick={() => setState({ revealed: total })}>Tout révéler</button>
            <button disabled={pending.length > 0} onClick={showPoints}>Afficher les points</button>
            <button className="ghost" onClick={() => setState({ phase: 'answer' })}>Rouvrir les réponses</button>
          </>
        )}
        {phase === 'points' && (
          <>
            {index + 1 < ROUNDS.length
              ? <button className="primary" onClick={() => goTo(index + 1)}>Manche suivante</button>
              : <button className="primary" onClick={() => setState({ phase: 'end' })}>Classement final</button>}
            <button className="ghost" onClick={() => setState({ phase: 'reveal' })}>Revoir les réponses</button>
          </>
        )}
        {index > 0 && <button className="ghost" onClick={() => goTo(index - 1)}>Manche précédente</button>}
        <button className="ghost" onClick={reset}>Réinitialiser</button>
      </div>

      {pending.length > 0 && (
        <div className="so-pending">
          <span>Réponses à valider : <strong>{pending.join(', ')}</strong></span>
          <button className="small" onClick={() => judge(pending)}>Tout valider</button>
        </div>
      )}

      <div className="team-boxes so-admin">
        {TEAMS.map((team) => {
          const referent = game?.referents?.[team]
          const answer = game?.answers?.[round.id]?.[team]
          const overrides = game?.overrides?.[round.id]?.[team]
          const found = textRound ? matches(round, answer, overrides) : []
          return (
            <div key={team} className="team-box" style={{ '--team': teamColor(team) }}>
              <h4>{team} <small>{grandTotal(team)} pts</small></h4>
              <p>
                {referent ? <>Répond : <strong>{roster[referent]?.name}</strong></> : <span className="muted">Personne ne répond encore</span>}
              </p>
              {referent && <button className="small ghost" onClick={() => remove(ref(db, `${BASE}/referents/${team}`))}>Libérer la place</button>}
              {!answer?.submitted && <p className="muted">Pas de réponse validée</p>}
              {answer?.submitted && (
                <>
                  {round.type === 'number' && <p className="so-number">{answer.values[0]}</p>}
                  {round.type === 'order' && <ol className="so-given">{answer.values.map((i) => <li key={i}>{round.answers[i].label}</li>)}</ol>}
                  {textRound && found.map((m, i) => (
                    <label key={i} className="so-judge">
                      <span>
                        {answer.values[i] || '—'}
                        {round.type === 'duo' && ` (${answer.counts?.[i] >= 0 ? answer.counts[i] : '?'})`}
                      </span>
                      {/* Correction possible si la reconnaissance automatique se trompe. */}
                      <select
                        className={m >= 0 ? 'good' : 'bad'}
                        value={m}
                        onChange={(e) => set(ref(db, `${BASE}/overrides/${round.id}/${team}/a${i}`), Number(e.target.value))}
                      >
                        <option value={-1}>✗ Faux</option>
                        {round.answers.map((a, j) => <option key={j} value={j}>✓ {a.label}</option>)}
                      </select>
                    </label>
                  ))}
                  <p><strong>{roundScore(round, answer, overrides)} point(s)</strong> sur cette manche</p>
                  {textRound && (pending.includes(team)
                    ? <button className="primary" onClick={() => judge([team])}>Valider la correction</button>
                    : <p className="so-judged">✓ Correction validée</p>)}
                  {phase === 'answer' && <button className="small ghost" onClick={() => reopen(team)}>Rouvrir la saisie</button>}
                </>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}

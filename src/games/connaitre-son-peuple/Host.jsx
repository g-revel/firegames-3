import { useNode } from '../../lib/hooks.js'
import { JoinQR, PlayerChips, TeamDot } from '../../components/Common.jsx'
import { ROOM } from '../../lib/room.js'

export default function CspHost({ roster, players }) {
  const base = `${ROOM}/games/csp`
  const [state] = useNode(`${base}/state`)
  const [guesses] = useNode(`${base}/guesses`)
  const [scores] = useNode(`${base}/scores`)

  const ranking = Object.entries(scores ?? {})
    .map(([id, s]) => ({ id, ...roster[id], ...s }))
    .filter((r) => r.name)
    .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name))

  if (!state || state.phase === 'lobby') {
    return (
      <div className="host-center">
        <h1>Connaître son peuple</h1>
        <p className="lead">Combien de personnes ont répondu « oui » ? Devinez au plus juste !</p>
        <JoinQR size={220} />
        <PlayerChips roster={roster} players={players} />
      </div>
    )
  }

  const revealed = state.phase === 'players_revealed' || state.phase === 'answer_revealed'
  const connected = Object.entries(players ?? {}).filter(([, p]) => p.connected).map(([id]) => id)

  return (
    <div className="host-center">
      {state.phase === 'finished' ? <h1>Classement final</h1> : (
        <>
          <p className="muted">Question {state.questionIndex + 1} / {state.totalQuestions}</p>
          <h1 className="question">{state.questionText}</h1>
          {state.phase === 'answer_revealed' && <div className="big-number">{state.trueAnswer}<small>« oui » sur {state.totalRespondents}</small></div>}
          <div className="guess-row">
            {connected.map((id) => {
              const g = guesses?.[id]
              return (
                <div key={id} className={`guess ${g?.submitted ? 'done' : ''}`}>
                  <TeamDot team={roster[id]?.team} />{roster[id]?.name}
                  <strong>{revealed && g?.submitted ? g.value : g?.submitted ? '✓' : '…'}</strong>
                </div>
              )
            })}
          </div>
        </>
      )}
      {ranking.length > 0 && (
        <div className="scoreboard">
          {ranking.map((r) => (
            <div key={r.id} className="score-line">
              <span><TeamDot team={r.team} />{r.name}</span>
              <span>{r.total}{state.pointsApplied && r.roundDelta ? <em className={r.roundDelta > 0 ? 'pos' : 'neg'}> {r.roundDelta > 0 ? '+' : ''}{r.roundDelta}</em> : null}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

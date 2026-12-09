import { TeamRoster } from '../../components/Common.jsx'
import { Celebration } from '../../components/ChristmasEffects.jsx'
import { ROSTER, TEAMS, teamColor, teamMembers } from '../../lib/room.js'
import { board, matches, rightPlace, roundScore } from './logic.js'
import { useGame, ROUNDS } from './useGame.js'
import './style.css'

// Écran projeté : purement affichage, tout est piloté depuis l'admin.
export default function ShodoHost({ players }) {
  const { game, loaded, phase, index, round, revealed, total, carried, matchingPlayed } = useGame()
  if (!loaded) return null

  if (phase === 'lobby') {
    return (
      <div className="host-center">
        <h1>Shodo en or</h1>
        <p className="lead">7 manches. Une seule personne par équipe répond sur son téléphone.</p>
        <TeamRoster
          players={players}
          footer={matchingPlayed
            ? (team) => <p className="mis-team-score">Score : <strong>{carried(team)}</strong> {carried(team) > 1 ? 'points' : 'point'}</p>
            : undefined}
        />
      </div>
    )
  }

  if (phase === 'end') {
    const ranking = TEAMS.map((team) => ({ team, points: total(team) })).sort((a, b) => b.points - a.points)
    return (
      <div className="host-center">
        <Celebration />
        <h1>Classement final</h1>
        <div className="so-ranking">
          {ranking.map(({ team, points }) => (
            <div key={team} className="so-rank" style={{ '--team': teamColor(team) }}>
              <span>{team}<small>{teamMembers(team).map((id) => ROSTER[id].name).join(' · ')}</small></span>
              <strong>{points}</strong>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="host-center">
      <p className="muted">Shodo en or · manche {index + 1} / {ROUNDS.length}</p>
      <h1 className="question">{round.question}</h1>
      {phase === 'answer' && <p className="lead">{round.instruction}<br />{round.hint}</p>}
      {phase === 'reveal' && <Board round={round} revealed={revealed} />}
      {phase !== 'reveal' && (
        <div className={`so-teams ${phase === 'points' ? 'with-solution' : ''} ${round.answers.length > 4 ? 'long' : ''}`}>
        {phase === 'points' && <Solution round={round} />}
          {TEAMS.map((team) => {
            const answer = game?.answers?.[round.id]?.[team]
            const referent = game?.referents?.[team]
            return (
              <div key={team} className="team-box" style={{ '--team': teamColor(team) }}>
                <h4>{team} <small>{total(team)} pts</small></h4>
                <p className="so-members">
                  {teamMembers(team).map((id) => (
                    <span key={id} className={id === referent ? 'referent' : ''}>{ROSTER[id].name}</span>
                  ))}
                </p>
                {phase === 'answer' && <p className="team-status">{answer?.submitted ? '✓ Réponse validée' : 'En réflexion…'}</p>}
                {phase === 'points' && <Given round={round} answer={answer} overrides={game?.overrides?.[round.id]?.[team]} />}
                {phase === 'points' && <p className="so-gain">+{roundScore(round, answer, game?.overrides?.[round.id]?.[team])}</p>}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// La vraie réponse, pour comparer avec celles des équipes.
function Solution({ round }) {
  const Tag = ['ranked', 'order'].includes(round.type) ? 'ol' : 'ul'
  return (
    <div className="team-box so-solution" style={{ '--team': '#ffcc33' }}>
      <h4>Bonne réponse</h4>
      {round.type === 'number' && <p className="so-number">{round.solution}</p>}
      <Tag className="so-given">
        {board(round).map((a) => <li key={a.i}>{a.label} <b>({a.count})</b></li>)}
      </Tag>
    </div>
  )
}

// Plateau des réponses : la plus citée en haut, révélées une à une en partant du bas.
function Board({ round, revealed }) {
  const rows = board(round)
  return (
    <ol className="so-board">
      {rows.map((a, rank) => {
        const shown = rows.length - rank <= revealed
        return (
          <li key={a.i} className={shown ? 'shown' : ''}>
            <b>{rank + 1}</b>
            <span>{shown ? a.label : '• • •'}</span>
            <strong>{shown ? a.count : ''}</strong>
          </li>
        )
      })}
    </ol>
  )
}

// Ce qu'une équipe a répondu, avec ce qui est juste.
function Given({ round, answer, overrides }) {
  if (!answer?.submitted) return <p className="muted so-none">Pas de réponse</p>
  if (round.type === 'number') return <p className="so-number">{answer.values[0]}</p>
  if (round.type === 'order') {
    return <ol className="so-given">{answer.values.map((i) => <li key={i}>{round.answers[i].label}</li>)}</ol>
  }
  const found = matches(round, answer, overrides)
  const Tag = round.type === 'ranked' ? 'ol' : 'ul'
  return (
    <Tag className="so-given">
      {found.map((m, i) => (
        <li key={i} className={m >= 0 ? 'good' : 'bad'}>
          {answer.values[i] || '—'}
          {round.type === 'duo' && answer.counts?.[i] >= 0 && ` (${answer.counts[i]})`}
          {m >= 0 && (rightPlace(round, i, m) && round.type === 'ranked' ? ' ✓✓' : ' ✓')}
        </li>
      ))}
    </Tag>
  )
}

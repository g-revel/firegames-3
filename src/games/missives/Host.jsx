import { useNode } from '../../lib/hooks.js'
import { TeamRoster } from '../../components/Common.jsx'
import { ROOM, ROSTER, TEAMS, teamColor, teamMembers } from '../../lib/room.js'
import { teamValidator, teamsWhoFound, ranking } from './logic.js'
import { ROUNDS, REVEAL_ORDER, roundKey, favorite } from './rounds.js'
import './style.css'

export default function MissivesHost({ roster, players }) {
  const [state] = useNode(`${ROOM}/games/missives/state`)
  const [boards] = useNode(`${ROOM}/games/missives/boards`)
  const [scores] = useNode(`${ROOM}/games/missives/scores`)
  const done = TEAMS.filter((team) => teamValidator(boards, roster, team))
  if (state?.phase === 'playing' && state.revealed != null) {
    if (state.showScores) return <Scores scores={scores} />
    return <Answers round={roundKey(state)} revealed={state.revealed} boards={boards} roster={roster} />
  }
  // En deuxième manche, chaque encadré rappelle les points déjà acquis sur l'autre manche.
  const previous = state?.phase === 'playing'
    ? Object.keys(ROUNDS).filter((r) => r !== roundKey(state) && scores?.[r])
    : []
  const points = Object.fromEntries(ranking(scores, previous, TEAMS).map((r) => [r.team, r.total]))
  return (
    <div className="host-center">
      <h1>Shodo Matching</h1>
      {state?.phase === 'playing' ? (
        <p className="lead">Manche {ROUNDS[roundKey(state)].label} : retrouvez le {ROUNDS[roundKey(state)].favorite} de chacun !</p>
      ) : (
        <p className="lead">Reliez chaque personne à son artiste ou groupe préféré, puis à son film préféré !</p>
      )}
      {state?.phase === 'playing' && (
        <div className="big-number">{done.length} / {TEAMS.length}<small>équipes ont validé</small></div>
      )}
      <TeamRoster
        players={players}
        footer={state?.phase === 'playing'
          ? (team) => (
            <>
              <p className="team-status">{done.includes(team) ? '✓ Réponse validée' : 'En cours…'}</p>
              {previous.length > 0 && (
                <p className="mis-team-score">Score : <strong>{points[team]}</strong> {points[team] > 1 ? 'points' : 'point'}</p>
              )}
            </>
          )
          : undefined}
      />
    </div>
  )
}

// Chaque personne avec son artiste ou son film, dévoilés un par un.
function Answers({ round, revealed, boards, roster }) {
  return (
    <div className="host-center">
      <h1>Shodo Matching</h1>
      <p className="lead">{round === 'film' ? 'Les films préférés' : 'Les artistes et groupes préférés'}</p>
      <div className={`mis-answers ${round}`}>
        {REVEAL_ORDER.map((id, i) => {
          const shown = i < revealed
          const item = shown ? favorite(id, round) : null
          const found = shown ? teamsWhoFound(boards, roster, TEAMS, id) : []
          return (
            <div key={id} className={`mis-answer ${shown ? 'shown' : ''}`} style={{ '--team': teamColor(ROSTER[id].team) }}>
              <h4>
                <Checks teams={TEAMS.slice(0, 2)} found={found} />
                <span className="mis-name">{ROSTER[id].name}</span>
                <Checks teams={TEAMS.slice(2)} found={found} />
              </h4>
              {item?.url && <img src={item.url} alt="" />}
              <p>{item ? item.title : '?'}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// Coches de part et d'autre du prénom : chaque équipe garde toujours la même place.
function Checks({ teams, found }) {
  return (
    <span className="mis-checks">
      {teams.map((team) => (
        <svg
          key={team}
          viewBox="0 0 20 20"
          className={found.includes(team) ? 'found' : ''}
          style={{ color: teamColor(team) }}
          role="img"
          aria-label={found.includes(team) ? `Trouvé par ${team}` : undefined}
          aria-hidden={!found.includes(team)}
        >
          <circle cx="10" cy="10" r="9.5" fill="#12131c" />
          <path d="M5 10.5l3.2 3.2L15 6.8" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ))}
    </span>
  )
}

function Scores({ scores }) {
  const rounds = Object.keys(ROUNDS)
  return (
    <div className="host-center">
      <h1>Shodo Matching</h1>
      <p className="lead">Les scores</p>
      <table className="mis-scores">
        <thead>
          <tr>
            <th />
            <th>Équipe</th>
            {rounds.map((r) => <th key={r}>{ROUNDS[r].label}</th>)}
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          {ranking(scores, rounds, TEAMS).map((row) => (
            <tr key={row.team} style={{ '--team': teamColor(row.team) }}>
              <td>{row.rank}</td>
              <th>
                {row.team}
                <small>{teamMembers(row.team).map((id) => ROSTER[id].name).join(' · ')}</small>
              </th>
              {row.rounds.map((n, i) => <td key={rounds[i]}>{n ?? '–'}</td>)}
              <td className="total">{row.total}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

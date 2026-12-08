import { useNode } from '../../lib/hooks.js'
import { JoinQR, PlayerChips, TeamDot } from '../../components/Common.jsx'
import { ROOM, TEAMS, teamColor } from '../../lib/room.js'
import { teamValidator } from './logic.js'
import { ROUNDS, roundKey } from './rounds.js'

export default function MissivesHost({ roster, players }) {
  const [state] = useNode(`${ROOM}/games/missives/state`)
  const [boards] = useNode(`${ROOM}/games/missives/boards`)
  const done = TEAMS.filter((team) => teamValidator(boards, roster, team))
  return (
    <div className="host-center">
      <h1>Les Missives secrètes</h1>
      {state?.phase === 'playing' ? (
        <p className="lead">Manche {ROUNDS[roundKey(state)].label} : retrouvez le {ROUNDS[roundKey(state)].favorite} de chacun !</p>
      ) : (
        <p className="lead">Reliez chaque personne à son artiste ou groupe préféré, puis à son film préféré !</p>
      )}
      {state?.phase === 'playing' ? (
        <>
          <div className="big-number">{done.length} / {TEAMS.length}<small>équipes ont validé</small></div>
          <div className="guess-row">
            {TEAMS.map((team) => (
              <div key={team} className={`guess ${done.includes(team) ? 'done' : ''}`} style={{ borderColor: teamColor(team) }}>
                <TeamDot team={team} />{team}<strong>{done.includes(team) ? '✓' : '…'}</strong>
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          <JoinQR size={220} />
          <PlayerChips roster={roster} players={players} />
        </>
      )}
    </div>
  )
}

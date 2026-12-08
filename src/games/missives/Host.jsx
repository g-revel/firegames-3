import { useNode } from '../../lib/hooks.js'
import { TeamRoster } from '../../components/Common.jsx'
import { ROOM, TEAMS } from '../../lib/room.js'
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
      {state?.phase === 'playing' && (
        <div className="big-number">{done.length} / {TEAMS.length}<small>équipes ont validé</small></div>
      )}
      <TeamRoster
        players={players}
        footer={state?.phase === 'playing'
          ? (team) => <p className="team-status">{done.includes(team) ? '✓ Réponse validée' : 'En cours…'}</p>
          : undefined}
      />
    </div>
  )
}

import { useNode } from '../../lib/hooks.js'
import { TeamRoster } from '../../components/Common.jsx'
import { ROOM, ROSTER, TEAMS, teamColor } from '../../lib/room.js'
import { teamValidator } from './logic.js'
import { ROUNDS, REVEAL_ORDER, roundKey, favorite } from './rounds.js'
import './style.css'

export default function MissivesHost({ roster, players }) {
  const [state] = useNode(`${ROOM}/games/missives/state`)
  const [boards] = useNode(`${ROOM}/games/missives/boards`)
  const done = TEAMS.filter((team) => teamValidator(boards, roster, team))
  if (state?.phase === 'playing' && state.revealed != null) {
    return <Answers round={roundKey(state)} revealed={state.revealed} />
  }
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
          ? (team) => <p className="team-status">{done.includes(team) ? '✓ Réponse validée' : 'En cours…'}</p>
          : undefined}
      />
    </div>
  )
}

// Chaque personne avec son artiste ou son film, dévoilés un par un.
function Answers({ round, revealed }) {
  return (
    <div className="host-center">
      <h1>Shodo Matching</h1>
      <p className="lead">{round === 'film' ? 'Les films préférés' : 'Les artistes et groupes préférés'}</p>
      <div className={`mis-answers ${round}`}>
        {REVEAL_ORDER.map((id, i) => {
          const shown = i < revealed
          const item = shown ? favorite(id, round) : null
          return (
            <div key={id} className={`mis-answer ${shown ? 'shown' : ''}`} style={{ '--team': teamColor(ROSTER[id].team) }}>
              <h4>{ROSTER[id].name}</h4>
              {item?.url && <img src={item.url} alt="" />}
              <p>{item ? item.title : '?'}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}

import { useNode } from '../../lib/hooks.js'
import { JoinQR, PlayerChips } from '../../components/Common.jsx'
import { ROOM } from '../../lib/room.js'
import { ROUNDS, roundKey } from './rounds.js'

export default function MissivesHost({ roster, players }) {
  const [state] = useNode(`${ROOM}/games/missives/state`)
  const [boards] = useNode(`${ROOM}/games/missives/boards`)
  const all = Object.values(boards ?? {})
  const done = all.filter((b) => b.validated).length
  return (
    <div className="host-center">
      <h1>Les Missives secrètes</h1>
      {state?.phase === 'playing' ? (
        <p className="lead">Manche {ROUNDS[roundKey(state)].label} : retrouvez le {ROUNDS[roundKey(state)].favorite} de chacun !</p>
      ) : (
        <p className="lead">Reliez chaque personne à son artiste ou groupe préféré, puis à son film préféré !</p>
      )}
      {state?.phase === 'playing' ? (
        <div className="big-number">{done} / {all.length}<small>joueurs ont validé</small></div>
      ) : (
        <>
          <JoinQR size={220} />
          <PlayerChips roster={roster} players={players} />
        </>
      )}
    </div>
  )
}

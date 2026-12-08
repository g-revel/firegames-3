import { useNode } from '../../lib/hooks.js'
import { JoinQR, PlayerChips } from '../../components/Common.jsx'
import { ROOM } from '../../lib/room.js'

export default function MissivesHost({ roster, players }) {
  const [state] = useNode(`${ROOM}/games/missives/state`)
  const [boards] = useNode(`${ROOM}/games/missives/boards`)
  const all = Object.values(boards ?? {})
  const done = all.filter((b) => b.validated).length
  return (
    <div className="host-center">
      <h1>Les Missives secrètes</h1>
      <p className="lead">
        Chaque carte affiche le nom d&apos;une personne et une info… qui n&apos;est pas la sienne.
        Échangez les infos pour que chacun retrouve la sienne !
      </p>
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

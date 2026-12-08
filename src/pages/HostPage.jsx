import { useNode } from '../lib/hooks.js'
import { ROOM } from '../lib/room.js'
import { getGame } from '../lib/games.js'
import { JoinQR, PlayerChips } from '../components/Common.jsx'

export default function HostPage() {
  const [meta, metaLoaded] = useNode(`${ROOM}/meta`)
  const [roster] = useNode(`${ROOM}/roster`)
  const [players] = useNode(`${ROOM}/players`)

  if (!metaLoaded) return <p className="center muted">Chargement…</p>
  if (!meta || !roster) return <p className="center muted">En attente de l&apos;organisateur…</p>

  const game = getGame(meta.currentGame)
  return (
    <main className="host">
      {game ? (
        <game.Host roster={roster} players={players} />
      ) : (
        <div className="host-center">
          <h1>Firegames</h1>
          <p className="lead">Scannez le QR code pour rejoindre la partie</p>
          <JoinQR size={240} />
          <PlayerChips roster={roster} players={players} />
        </div>
      )}
    </main>
  )
}

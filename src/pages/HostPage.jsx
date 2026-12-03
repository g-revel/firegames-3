import { useParams, Link } from 'react-router-dom'
import { useNode } from '../lib/hooks.js'
import { normalizeCode } from '../lib/room.js'
import { getGame } from '../lib/games.js'
import { JoinQR, PlayerChips } from '../components/Common.jsx'

export default function HostPage() {
  const code = normalizeCode(useParams().code)
  const [meta, metaLoaded] = useNode(`rooms/${code}/meta`)
  const [roster] = useNode(`rooms/${code}/roster`)
  const [players] = useNode(`rooms/${code}/players`)

  if (!metaLoaded) return <p className="center muted">Chargement…</p>
  if (!meta || !roster) return <p className="center">Salle {code} introuvable. <Link to="/">Retour</Link></p>

  const game = getGame(meta.currentGame)
  return (
    <main className="host">
      {game ? (
        <game.Host code={code} roster={roster} players={players} />
      ) : (
        <div className="host-center">
          <h1>Firegames</h1>
          <p className="lead">Scannez le QR code pour rejoindre la salle <strong>{code}</strong></p>
          <JoinQR code={code} size={240} />
          <PlayerChips roster={roster} players={players} />
        </div>
      )}
    </main>
  )
}

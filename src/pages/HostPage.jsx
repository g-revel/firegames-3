import { useNode } from '../lib/hooks.js'
import { ROOM, ROSTER as roster } from '../lib/room.js'
import { getGame } from '../lib/games.js'
import { JoinQR, TeamRoster } from '../components/Common.jsx'
import { Garland, Scenery, Sleigh, Snow } from '../components/ChristmasEffects.jsx'

export default function HostPage() {
  const [meta, metaLoaded] = useNode(`${ROOM}/meta`)
  const [players] = useNode(`${ROOM}/players`)

  if (!metaLoaded) return <p className="center muted">Chargement…</p>
  if (!meta) return <p className="center muted">En attente de l&apos;organisateur…</p>

  const game = getGame(meta.currentGame)
  // Spin and Greed occupe tout l'écran avec son propre décor.
  const decor = meta.currentGame !== 'greed'
  return (
    <main className={`host ${decor ? 'xmas' : ''}`}>
      {decor && (
        <>
          <Scenery />
          <Garland />
          <Sleigh />
          <Snow count={80} />
        </>
      )}
      {/* Toujours visible, quel que soit le jeu. */}
      <div className="host-qr"><JoinQR size={160} /></div>
      {game ? (
        <game.Host roster={roster} players={players} />
      ) : (
        <div className="host-center">
          <h1>Firegames</h1>
          <p className="lead">Scannez le QR code pour rejoindre la partie</p>
          <TeamRoster players={players} />
        </div>
      )}
    </main>
  )
}

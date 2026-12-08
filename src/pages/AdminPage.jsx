import { useEffect } from 'react'
import { ref, update } from 'firebase/database'
import { db } from '../firebase.js'
import { useNode } from '../lib/hooks.js'
import { ROOM, ensureSession, resetSession } from '../lib/room.js'
import { GAMES, getGame } from '../lib/games.js'
import { JoinQR, PlayerChips } from '../components/Common.jsx'

export default function AdminPage() {
  const [meta, metaLoaded] = useNode(`${ROOM}/meta`)
  const [roster] = useNode(`${ROOM}/roster`)
  const [players] = useNode(`${ROOM}/players`)

  useEffect(() => {
    if (metaLoaded && !meta) ensureSession()
  }, [metaLoaded, meta])

  if (!meta || !roster) return <p className="center muted">Chargement…</p>

  const game = getGame(meta.currentGame)
  const setMeta = (patch) => update(ref(db, `${ROOM}/meta`), patch)
  const connectedCount = Object.values(players ?? {}).filter((p) => p.connected).length

  return (
    <main className="page">
      <header className="admin-head">
        <div>
          <h1>Espace organisateur</h1>
          <a href="/host" target="_blank" rel="noreferrer">Ouvrir l&apos;écran host ↗</a>
        </div>
        <JoinQR size={110} />
      </header>

      <section className="card">
        <h3>Joueurs connectés ({connectedCount} / {Object.keys(roster).length})</h3>
        <PlayerChips roster={roster} players={players} />
        <label className="check">
          <input type="checkbox" checked={!!meta.rosterLocked} onChange={(e) => setMeta({ rosterLocked: e.target.checked })} />
          Verrouiller les arrivées (les nouveaux ne peuvent plus rejoindre)
        </label>
      </section>

      <section className="card">
        <h3>Choix du jeu</h3>
        <div className="row">
          <button className={game ? '' : 'primary'} onClick={() => setMeta({ currentGame: null })}>Accueil</button>
          {GAMES.map((g) => (
            <button key={g.id} className={meta.currentGame === g.id ? 'primary' : ''} onClick={() => setMeta({ currentGame: g.id })}>{g.title}</button>
          ))}
        </div>
      </section>

      {game && <game.Admin roster={roster} players={players} />}

      <button
        className="ghost small"
        onClick={() => window.confirm('Effacer toutes les parties et tous les scores ?') && resetSession()}
      >
        Nouvelle session
      </button>
    </main>
  )
}

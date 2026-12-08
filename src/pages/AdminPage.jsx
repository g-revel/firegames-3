import { useEffect } from 'react'
import { ref, update } from 'firebase/database'
import { db } from '../firebase.js'
import { useNode } from '../lib/hooks.js'
import { ROOM, ROSTER as roster, PLAYER_IDS, ensureSession, resetSession } from '../lib/room.js'
import { GAMES, getGame } from '../lib/games.js'
import { JoinQR, TeamRoster } from '../components/Common.jsx'

export default function AdminPage() {
  const [meta, metaLoaded] = useNode(`${ROOM}/meta`)
  const [players] = useNode(`${ROOM}/players`)

  useEffect(() => {
    if (metaLoaded && !meta) ensureSession()
  }, [metaLoaded, meta])

  if (!meta) return <p className="center muted">Chargement…</p>

  const game = getGame(meta.currentGame)
  const setMeta = (patch) => update(ref(db, `${ROOM}/meta`), patch)
  const connectedCount = PLAYER_IDS.filter((id) => players?.[id]?.connected).length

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
        <h3>Joueurs connectés ({connectedCount} / {PLAYER_IDS.length})</h3>
        <TeamRoster roster={roster} players={players} ids={PLAYER_IDS} />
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

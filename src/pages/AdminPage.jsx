import { useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { ref, update } from 'firebase/database'
import { db } from '../firebase.js'
import { useNode } from '../lib/hooks.js'
import { createRoom, normalizeCode } from '../lib/room.js'
import { GAMES, getGame } from '../lib/games.js'
import { JoinQR, PlayerChips } from '../components/Common.jsx'

export default function AdminPage() {
  const { code } = useParams()
  return code ? <AdminRoom code={normalizeCode(code)} /> : <AdminHome />
}

function AdminHome() {
  const navigate = useNavigate()
  const [resume, setResume] = useState('')
  const [busy, setBusy] = useState(false)
  async function create() {
    setBusy(true)
    try {
      navigate(`/admin/${await createRoom()}`)
    } finally {
      setBusy(false)
    }
  }
  return (
    <main className="page narrow center">
      <h1>Espace organisateur</h1>
      <button className="primary wide" onClick={create} disabled={busy}>Créer une salle</button>
      <p className="muted">ou reprendre une salle existante</p>
      <form className="row" onSubmit={(e) => { e.preventDefault(); if (resume) navigate(`/admin/${normalizeCode(resume)}`) }}>
        <input className="code-input" value={resume} onChange={(e) => setResume(e.target.value)} placeholder="CODE" maxLength={4} />
        <button>Reprendre</button>
      </form>
      <Link to="/" className="muted">Accueil</Link>
    </main>
  )
}

function AdminRoom({ code }) {
  const [meta, metaLoaded] = useNode(`rooms/${code}/meta`)
  const [roster] = useNode(`rooms/${code}/roster`)
  const [players] = useNode(`rooms/${code}/players`)

  if (!metaLoaded) return <p className="center muted">Chargement…</p>
  if (!meta || !roster) return <p className="center">Salle {code} introuvable. <Link to="/admin">Retour</Link></p>

  const game = getGame(meta.currentGame)
  const setMeta = (patch) => update(ref(db, `rooms/${code}/meta`), patch)
  const connectedCount = Object.values(players ?? {}).filter((p) => p.connected).length

  return (
    <main className="page">
      <header className="admin-head">
        <div>
          <div className="muted">Salle</div>
          <div className="room-code">{code}</div>
          <a href={`/r/${code}/host`} target="_blank" rel="noreferrer">Ouvrir l&apos;écran host ↗</a>
        </div>
        <JoinQR code={code} size={110} />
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
        <h3>Jeu en cours</h3>
        <div className="row">
          {GAMES.map((g) => (
            <button key={g.id} className={meta.currentGame === g.id ? 'primary' : ''} onClick={() => setMeta({ currentGame: g.id })}>{g.title}</button>
          ))}
        </div>
      </section>

      {game && <game.Admin code={code} roster={roster} players={players} />}
    </main>
  )
}

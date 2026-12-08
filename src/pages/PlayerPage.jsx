import { useEffect, useState } from 'react'
import { auth } from '../firebase.js'
import { useNode } from '../lib/hooks.js'
import { claimName, releaseName, startPresence, storedPid, storePid, clearPid, ROOM, ROSTER as roster, PLAYER_IDS } from '../lib/room.js'
import { getGame } from '../lib/games.js'
import { TeamDot } from '../components/Common.jsx'
import { PlayerScenery } from '../components/ChristmasEffects.jsx'

export default function PlayerPage() {
  const [meta, metaLoaded] = useNode(`${ROOM}/meta`)
  const [players] = useNode(`${ROOM}/players`)
  const [pid, setPid] = useState(() => (PLAYER_IDS.includes(storedPid()) ? storedPid() : null))
  const [error, setError] = useState(null)
  const [pending, setPending] = useState(null)

  const exists = metaLoaded && !!meta

  // Reconnexion automatique avec l'identité mémorisée + présence.
  useEffect(() => {
    if (!exists || !pid) return undefined
    let unsub
    let cancelled = false
    claimName(pid).then((res) => {
      if (cancelled) return
      if (res.ok) unsub = startPresence(pid)
      else {
        clearPid()
        setPid(null)
        setError(res.reason === 'locked' ? 'La partie est verrouillée.' : 'Ce nom est déjà pris.')
      }
    })
    return () => { cancelled = true; unsub?.() }
  }, [exists, pid])

  if (!metaLoaded) return <Shell><p className="center muted">Chargement…</p></Shell>
  if (!exists) return <Shell><p className="center muted">En attente de l&apos;organisateur…</p></Shell>

  if (!pid) {
    // Un nom tenu par ce même téléphone reste disponible.
    const taken = (id) => players?.[id]?.connected && players[id].uid !== auth.currentUser?.uid
    const list = PLAYER_IDS.map((id) => [id, roster[id]]).sort(([, a], [, b]) => a.name.localeCompare(b.name))
    const confirm = async () => {
      const res = await claimName(pending)
      if (res.ok) { storePid(pending); setPid(pending); setError(null) }
      else setError(res.reason === 'locked' ? 'La partie est verrouillée.' : 'Ce nom vient d\'être pris.')
      setPending(null)
    }
    return (
      <Shell>
        <h1 className="center">Qui es-tu ?</h1>
        {error && <p className="error center">{error}</p>}
        {pending ? (
          <div className="center stack">
            <p>Tu es bien <strong>{roster[pending].name}</strong> ?</p>
            <button className="primary wide" onClick={confirm}>Oui, c&apos;est moi</button>
            <button className="ghost wide" onClick={() => setPending(null)}>Non</button>
          </div>
        ) : (
          <div className="name-grid">
            {list.map(([id, p]) => (
              <button key={id} disabled={taken(id)} onClick={() => setPending(id)}>
                <TeamDot team={p.team} />{p.name}
              </button>
            ))}
          </div>
        )}
      </Shell>
    )
  }

  const game = getGame(meta.currentGame)
  return (
    <Shell>
      <header className="player-head">
        <span><TeamDot team={roster[pid]?.team} />{roster[pid]?.name}</span>
        <button className="small ghost" onClick={() => { releaseName(pid); clearPid(); setPid(null) }}>Changer</button>
      </header>
      {game ? <game.Player roster={roster} players={players} pid={pid} /> : <p className="center muted">En attente du prochain jeu…</p>}
    </Shell>
  )
}

// Cadre commun à tous les écrans joueur.
function Shell({ children }) {
  return (
    <main className="page narrow xmas-player">
      <PlayerScenery />
      {children}
    </main>
  )
}

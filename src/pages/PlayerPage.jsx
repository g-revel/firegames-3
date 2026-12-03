import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useNode } from '../lib/hooks.js'
import { claimName, startPresence, storedPid, storePid, clearPid, normalizeCode } from '../lib/room.js'
import { getGame } from '../lib/games.js'
import { TeamDot } from '../components/Common.jsx'

export default function PlayerPage() {
  const code = normalizeCode(useParams().code)
  const [meta, metaLoaded] = useNode(`rooms/${code}/meta`)
  const [roster] = useNode(`rooms/${code}/roster`)
  const [players] = useNode(`rooms/${code}/players`)
  const [pid, setPid] = useState(() => storedPid(code))
  const [error, setError] = useState(null)
  const [pending, setPending] = useState(null)

  const exists = metaLoaded && meta && roster

  // Reconnexion automatique avec l'identité mémorisée + présence.
  useEffect(() => {
    if (!exists || !pid) return undefined
    let unsub
    let cancelled = false
    claimName(code, pid).then((res) => {
      if (cancelled) return
      if (res.ok) unsub = startPresence(code, pid)
      else {
        clearPid(code)
        setPid(null)
        setError(res.reason === 'locked' ? 'La partie est verrouillée.' : 'Ce nom est déjà pris.')
      }
    })
    return () => { cancelled = true; unsub?.() }
  }, [exists, code, pid])

  if (!metaLoaded) return <p className="center muted">Chargement…</p>
  if (!exists) return <p className="center">Salle {code} introuvable. <Link to="/">Retour</Link></p>

  if (!pid) {
    const taken = (id) => players?.[id]?.connected
    const list = Object.entries(roster).sort(([, a], [, b]) => a.name.localeCompare(b.name))
    const confirm = async () => {
      const res = await claimName(code, pending)
      if (res.ok) { storePid(code, pending); setPid(pending); setError(null) }
      else setError(res.reason === 'locked' ? 'La partie est verrouillée.' : 'Ce nom vient d\'être pris.')
      setPending(null)
    }
    return (
      <main className="page narrow">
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
      </main>
    )
  }

  const game = getGame(meta.currentGame)
  return (
    <main className="page narrow">
      <header className="player-head">
        <span><TeamDot team={roster[pid]?.team} />{roster[pid]?.name}</span>
        <button className="small ghost" onClick={() => { clearPid(code); setPid(null) }}>Changer</button>
      </header>
      {game ? <game.Player code={code} roster={roster} players={players} pid={pid} /> : <p className="center muted">En attente du prochain jeu…</p>}
    </main>
  )
}

import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { normalizeCode } from '../lib/room.js'

export default function Home() {
  const [code, setCode] = useState('')
  const navigate = useNavigate()
  const submit = (e) => {
    e.preventDefault()
    if (code.trim()) navigate(`/r/${normalizeCode(code)}`)
  }
  return (
    <main className="page narrow center">
      <h1>Firegames</h1>
      <form onSubmit={submit} className="stack">
        <input className="code-input" value={code} onChange={(e) => setCode(e.target.value)} placeholder="CODE" maxLength={4} autoCapitalize="characters" autoComplete="off" />
        <button className="primary wide" disabled={code.trim().length < 4}>Rejoindre</button>
      </form>
      <p><Link to="/admin" className="muted">Espace organisateur</Link></p>
    </main>
  )
}

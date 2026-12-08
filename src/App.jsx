import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { authReady } from './firebase.js'
import AdminPage from './pages/AdminPage.jsx'
import PlayerPage from './pages/PlayerPage.jsx'
import HostPage from './pages/HostPage.jsx'

export default function App() {
  const [ready, setReady] = useState(false)
  const [error, setError] = useState(null)
  useEffect(() => {
    authReady.then(() => setReady(true), (e) => setError(e))
  }, [])

  if (error) return <p className="center">Connexion à Firebase impossible : {error.message}</p>
  if (!ready) return <p className="center muted">Connexion…</p>

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PlayerPage />} />
        <Route path="/host" element={<HostPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

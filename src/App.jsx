import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { authReady } from './firebase.js'
import Home from './pages/Home.jsx'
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
        <Route path="/" element={<Home />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/admin/:code" element={<AdminPage />} />
        <Route path="/r/:code" element={<PlayerPage />} />
        <Route path="/r/:code/host" element={<HostPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

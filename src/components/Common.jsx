import { QRCodeSVG } from 'qrcode.react'
import { teamColor } from '../lib/room.js'

export function TeamDot({ team }) {
  if (!team) return null
  return <span className="team-dot" style={{ background: teamColor(team) }} title={team} />
}

export function JoinQR({ size = 160 }) {
  const url = `${window.location.origin}/`
  return (
    <div className="qr">
      <div className="qr-box">
        <QRCodeSVG value={url} size={size} bgColor="#ffffff" fgColor="#111" marginSize={2} />
      </div>
      <div className="qr-url">{url}</div>
    </div>
  )
}

export function PlayerChips({ roster, players }) {
  const list = Object.entries(players ?? {})
    .filter(([, p]) => p.connected)
    .map(([id]) => ({ id, ...roster[id] }))
    .sort((a, b) => a.name.localeCompare(b.name))
  return (
    <div className="chips">
      {list.length === 0 && <span className="muted">Personne n&apos;est connecté pour l&apos;instant</span>}
      {list.map((p) => (
        <span key={p.id} className="chip">
          <TeamDot team={p.team} />
          {p.name}
        </span>
      ))}
    </div>
  )
}

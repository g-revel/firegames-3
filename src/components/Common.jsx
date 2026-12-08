import { QRCodeSVG } from 'qrcode.react'
import { teamColor, TEAMS } from '../lib/room.js'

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

// Vue organisateur : tous les joueurs rangés par équipe, les absents estompés.
export function TeamRoster({ roster, players, ids }) {
  return (
    <div className="team-boxes">
      {TEAMS.map((team) => {
        const members = ids.filter((id) => roster[id].team === team).sort((a, b) => roster[a].name.localeCompare(roster[b].name))
        const online = members.filter((id) => players?.[id]?.connected).length
        return (
          <div key={team} className="team-box" style={{ '--team': teamColor(team) }}>
            <h4>{team} <small>{online} / {members.length}</small></h4>
            {members.map((id) => (
              <div key={id} className={`team-line ${players?.[id]?.connected ? '' : 'offline'}`}>
                <span>{roster[id].name}</span>
                <span>{players?.[id]?.connected ? '● connecté' : 'absent'}</span>
              </div>
            ))}
          </div>
        )
      })}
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

import { QRCodeSVG } from 'qrcode.react'
import { teamColor, teamMembers, TEAMS, ROSTER } from '../lib/room.js'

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

// Les joueurs rangés par équipe, les absents estompés. `footer(team)` ajoute une ligne d'état.
export function TeamRoster({ players, footer }) {
  return (
    <div className="team-boxes">
      {TEAMS.map((team) => {
        const members = teamMembers(team)
        const online = members.filter((id) => players?.[id]?.connected).length
        return (
          <div key={team} className="team-box" style={{ '--team': teamColor(team) }}>
            <h4>{team} <small>{online} / {members.length}</small></h4>
            {members.map((id) => (
              <div key={id} className={`team-line ${players?.[id]?.connected ? '' : 'offline'}`}>
                <span>{ROSTER[id].name}</span>
                <span>{players?.[id]?.connected ? '● connecté' : 'absent'}</span>
              </div>
            ))}
            {footer?.(team)}
          </div>
        )
      })}
    </div>
  )
}

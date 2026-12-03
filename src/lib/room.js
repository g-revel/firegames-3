import { ref, set, get, runTransaction, onValue, onDisconnect, serverTimestamp } from 'firebase/database'
import { db, auth } from '../firebase.js'
import missivesData from '../games/missives/data.json'

const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ'

export function randomCode() {
  return Array.from({ length: 4 }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join('')
}

export const normalizeCode = (code) => (code ?? '').trim().toUpperCase()

// Roster par défaut : les personnes des Missives secrètes (même source que BijinTohyo).
export function defaultRoster() {
  return Object.fromEntries(
    missivesData.people.map((p, i) => [`p${i + 1}`, { name: p.name, team: p.team, info: p.info }]),
  )
}

export async function createRoom() {
  for (let i = 0; i < 10; i++) {
    const code = randomCode()
    const snap = await get(ref(db, `rooms/${code}/meta`))
    if (snap.exists()) continue
    await set(ref(db, `rooms/${code}`), {
      meta: { createdAt: serverTimestamp(), currentGame: null, rosterLocked: false },
      roster: defaultRoster(),
    })
    return code
  }
  throw new Error('Impossible de générer un code de salle')
}

// Réserve un nom du roster. Transaction : un nom pris par un joueur connecté est refusé,
// celui d'un joueur déconnecté (ou du même appareil) est récupéré.
export async function claimName(code, pid) {
  const uid = auth.currentUser.uid
  const meta = (await get(ref(db, `rooms/${code}/meta`))).val()
  const existing = (await get(ref(db, `rooms/${code}/players/${pid}`))).val()
  if (meta?.rosterLocked && !existing) return { ok: false, reason: 'locked' }
  const result = await runTransaction(ref(db, `rooms/${code}/players/${pid}`), (cur) => {
    if (cur && cur.connected && cur.uid !== uid) return undefined // abandon
    return { uid, connected: true, joinedAt: cur?.joinedAt ?? Date.now() }
  })
  return result.committed ? { ok: true } : { ok: false, reason: 'taken' }
}

// Marque le joueur connecté, et déconnecté automatiquement à la perte de connexion.
export function startPresence(code, pid) {
  const connectedRef = ref(db, `rooms/${code}/players/${pid}/connected`)
  return onValue(ref(db, '.info/connected'), (snap) => {
    if (snap.val() === true) {
      onDisconnect(connectedRef).set(false)
      set(connectedRef, true)
    }
  })
}

export const storedPid = (code) => localStorage.getItem(`fg3:${code}:pid`)
export const storePid = (code, pid) => localStorage.setItem(`fg3:${code}:pid`, pid)
export const clearPid = (code) => localStorage.removeItem(`fg3:${code}:pid`)

export const teamColors = {
  'Bene Gesserit': '#b58cf0',
  Harkonnen: '#f0a24a',
  Fremen: '#6fb0f2',
  Empire: '#ffffff',
  Atreides: '#f06868',
}
export const teamColor = (team) => teamColors[team] ?? '#9aa0c0'

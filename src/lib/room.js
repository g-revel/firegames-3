import { ref, set, get, update, runTransaction, onValue, onDisconnect, serverTimestamp } from 'firebase/database'
import { db, auth } from '../firebase.js'
import missivesData from '../games/missives/data.json'

// Session unique : tout vit sous ce nœud.
export const ROOM = 'rooms/main'

// Roster par défaut : les personnes des Missives secrètes (même source que BijinTohyo).
export function defaultRoster() {
  return Object.fromEntries(
    missivesData.people.map((p, i) => [`p${i + 1}`, { name: p.name, team: p.team, info: p.info }]),
  )
}

const freshMeta = () => ({ createdAt: serverTimestamp(), currentGame: null, rosterLocked: false })

// Crée la session au premier passage de l'organisateur.
export async function ensureSession() {
  const snap = await get(ref(db, `${ROOM}/meta`))
  if (!snap.exists()) await update(ref(db, ROOM), { meta: freshMeta(), roster: defaultRoster() })
}

// Efface les parties et recharge le roster. Les joueurs connectés le restent.
export const resetSession = () =>
  update(ref(db, ROOM), { meta: freshMeta(), roster: defaultRoster(), games: null })

// Réserve un nom du roster. Transaction : un nom pris par un joueur connecté est refusé,
// celui d'un joueur déconnecté (ou du même appareil) est récupéré.
export async function claimName(pid) {
  const uid = auth.currentUser.uid
  const meta = (await get(ref(db, `${ROOM}/meta`))).val()
  const existing = (await get(ref(db, `${ROOM}/players/${pid}`))).val()
  if (meta?.rosterLocked && !existing) return { ok: false, reason: 'locked' }
  const result = await runTransaction(ref(db, `${ROOM}/players/${pid}`), (cur) => {
    if (cur && cur.connected && cur.uid !== uid) return undefined // abandon
    return { uid, connected: true, joinedAt: cur?.joinedAt ?? Date.now() }
  })
  return result.committed ? { ok: true } : { ok: false, reason: 'taken' }
}

// Marque le joueur connecté, et déconnecté automatiquement à la perte de connexion.
export function startPresence(pid) {
  const connectedRef = ref(db, `${ROOM}/players/${pid}/connected`)
  return onValue(ref(db, '.info/connected'), (snap) => {
    if (snap.val() === true) {
      onDisconnect(connectedRef).set(false)
      set(connectedRef, true)
    }
  })
}

const PID_KEY = 'fg3:pid'
export const storedPid = () => localStorage.getItem(PID_KEY)
export const storePid = (pid) => localStorage.setItem(PID_KEY, pid)
export const clearPid = () => localStorage.removeItem(PID_KEY)

export const teamColors = {
  'Bene Gesserit': '#b58cf0',
  Harkonnen: '#f0a24a',
  Fremen: '#6fb0f2',
  Empire: '#ffffff',
  Atreides: '#f06868',
}
export const teamColor = (team) => teamColors[team] ?? '#9aa0c0'

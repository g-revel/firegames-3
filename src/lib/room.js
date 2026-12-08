import { ref, set, get, update, runTransaction, onValue, onDisconnect, serverTimestamp } from 'firebase/database'
import { db, auth } from '../firebase.js'
import missivesData from '../games/missives/data2.json'

// Session unique : tout vit sous ce nœud.
export const ROOM = 'rooms/main'

// Liste des joueurs, lue directement dans les données : elle n'est pas copiée dans la base,
// où elle resterait périmée après une modification du fichier.
export const ROSTER = Object.fromEntries(
  missivesData.people.map((p) => [p.id, { name: p.name, team: p.team, plays: p.plays !== false }]),
)
// Ceux qui peuvent se connecter : les autres restent dans les jeux, sans être proposés à l'arrivée.
export const PLAYER_IDS = Object.keys(ROSTER).filter((id) => ROSTER[id].plays)

const freshMeta = () => ({ createdAt: serverTimestamp(), currentGame: null, rosterLocked: false })

// Crée la session au premier passage de l'organisateur.
export async function ensureSession() {
  const snap = await get(ref(db, `${ROOM}/meta`))
  if (!snap.exists()) await update(ref(db, ROOM), { meta: freshMeta() })
}

// Efface les parties. Les joueurs connectés le restent.
export const resetSession = () =>
  update(ref(db, ROOM), { meta: freshMeta(), roster: null, games: null })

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

// Libère le nom quand on en change : sans cela il reste « connecté » et ne peut plus être repris.
export async function releaseName(pid) {
  const connectedRef = ref(db, `${ROOM}/players/${pid}/connected`)
  await onDisconnect(connectedRef).cancel()
  await set(connectedRef, false)
}

const PID_KEY = 'fg3:pid2'
export const storedPid = () => localStorage.getItem(PID_KEY)
export const storePid = (pid) => localStorage.setItem(PID_KEY, pid)
export const clearPid = () => localStorage.removeItem(PID_KEY)

export const teamColors = {
  Rudolph: '#f06868',
  Tornade: '#6fb0f2',
  Danseur: '#4cc38a',
  Comète: '#f0a24a',
}
export const TEAMS = Object.keys(teamColors)
// Ids des joueurs d'une équipe, triés par prénom.
export const teamMembers = (team) =>
  PLAYER_IDS.filter((id) => ROSTER[id].team === team).sort((a, b) => ROSTER[a].name.localeCompare(ROSTER[b].name))
export const teamColor = (team) => teamColors[team] ?? '#9aa0c0'

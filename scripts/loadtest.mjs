// Test de charge sur les émulateurs : 20 clients (20 uid distincts) se connectent, réservent un nom,
// et 5 clients se disputent le même nom. Usage : node scripts/loadtest.mjs (émulateurs lancés)
import { initializeApp } from 'firebase/app'
import { getAuth, signInAnonymously, connectAuthEmulator } from 'firebase/auth'
import { getDatabase, ref, set, get, runTransaction, connectDatabaseEmulator, goOffline } from 'firebase/database'

const CODE = 'TEST'
async function client(i) {
  const app = initializeApp({ apiKey: 'x', projectId: 'fir-2-72aad', databaseURL: 'http://localhost:9000?ns=fir-2-72aad' }, `c${i}`)
  const auth = getAuth(app)
  connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true })
  const db = getDatabase(app)
  connectDatabaseEmulator(db, 'localhost', 9000)
  const { user } = await signInAnonymously(auth)
  return { app, db, uid: user.uid }
}
const claim = async ({ db, uid }, pid) => {
  const r = await runTransaction(ref(db, `rooms/${CODE}/players/${pid}`), (cur) => {
    if (cur && cur.connected && cur.uid !== uid) return undefined
    return { uid, connected: true, joinedAt: Date.now() }
  })
  return r.committed
}

const clients = await Promise.all(Array.from({ length: 20 }, (_, i) => client(i)))
await set(ref(clients[0].db, `rooms/${CODE}/meta`), { currentGame: 'csp' })

// 1) 20 joueurs, 20 noms distincts, en même temps
const t0 = Date.now()
const res = await Promise.all(clients.map((c, i) => claim(c, `p${i + 1}`)))
console.log(`20 claims distincts : ${res.filter(Boolean).length}/20 en ${Date.now() - t0} ms`)

// 2) 5 clients se disputent le même nom
const contested = await Promise.all(clients.slice(0, 5).map((c) => claim(c, 'p99')))
console.log(`course sur un même nom : ${contested.filter(Boolean).length} gagnant(s) (attendu 1)`)

// 3) 20 réponses simultanées
await Promise.all(clients.map((c, i) => set(ref(c.db, `rooms/${CODE}/games/csp/guesses/p${i + 1}`), { value: i, submitted: true })))
const g = (await get(ref(clients[0].db, `rooms/${CODE}/games/csp/guesses`))).val()
console.log(`réponses enregistrées : ${Object.keys(g).length}/20`)

// 4) un client ne peut pas prendre le nom d'un autre joueur connecté
const stolen = await claim(clients[1], 'p1')
console.log(`vol du nom p1 par un autre : ${stolen ? 'ÉCHEC (réussi à tort)' : 'refusé, OK'}`)
clients.forEach((c) => goOffline(c.db))
process.exit(0)

import { initializeApp } from 'firebase/app'
import { getDatabase, connectDatabaseEmulator } from 'firebase/database'
import { getAuth, signInAnonymously, onAuthStateChanged, connectAuthEmulator } from 'firebase/auth'

const env = import.meta.env

const app = initializeApp({
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: env.VITE_FIREBASE_DATABASE_URL,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  appId: env.VITE_FIREBASE_APP_ID,
})

export const db = getDatabase(app)
export const auth = getAuth(app)

if (env.VITE_USE_EMULATORS === 'true') {
  connectDatabaseEmulator(db, 'localhost', 9000)
  connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true })
}

// Résout avec l'utilisateur anonyme (restauré depuis IndexedDB ou nouvellement créé).
export const authReady = new Promise((resolve, reject) => {
  const unsub = onAuthStateChanged(auth, (user) => {
    if (user) {
      unsub()
      resolve(user)
    } else {
      signInAnonymously(auth).catch(reject)
    }
  })
})

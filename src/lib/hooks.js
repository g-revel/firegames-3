import { useEffect, useState } from 'react'
import { onValue, ref } from 'firebase/database'
import { db } from '../firebase.js'

// Écoute un nœud de la base. Retourne [valeur, chargé].
export function useNode(path) {
  const [state, setState] = useState({ path: null, value: null })
  useEffect(() => {
    if (!path) return undefined
    return onValue(ref(db, path), (snap) => setState({ path, value: snap.val() }))
  }, [path])
  const loaded = state.path === path
  return [loaded ? state.value : null, loaded]
}

// Liste [{id, ...valeur}] à partir d'un objet indexé par id.
export function toList(obj) {
  return Object.entries(obj ?? {}).map(([id, v]) => ({ id, ...v }))
}

// Ids des joueurs actuellement connectés.
export const connectedIds = (players) =>
  Object.entries(players ?? {})
    .filter(([, p]) => p.connected)
    .map(([id]) => id)

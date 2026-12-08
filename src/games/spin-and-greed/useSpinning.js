import { useEffect, useState } from 'react'

export const SPIN_MS = 3500

// Vrai pendant l'animation d'un nouveau tirage (pas au rechargement de la page).
export function useSpinning(state) {
  const [settled, setSettled] = useState(state.spinId)
  const spinning = state.phase === 'pick' && state.played === 0 && state.spinId !== settled
  useEffect(() => {
    if (!spinning) return undefined
    const timer = setTimeout(() => setSettled(state.spinId), SPIN_MS)
    return () => clearTimeout(timer)
  }, [spinning, state.spinId])
  return spinning
}

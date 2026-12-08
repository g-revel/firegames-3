import data from './data.json'
import { useNode } from '../../lib/hooks.js'
import { ROOM } from '../../lib/room.js'

export const ROUNDS = data.rounds
export const BASE = `${ROOM}/games/shodo`

// État partagé de la partie, avec les valeurs par défaut.
export function useGame() {
  const [game, loaded] = useNode(BASE)
  const phase = game?.state?.phase ?? 'lobby'
  const index = game?.state?.round ?? 0
  return { game, loaded, phase, index, round: ROUNDS[index], revealed: game?.state?.revealed ?? 0 }
}

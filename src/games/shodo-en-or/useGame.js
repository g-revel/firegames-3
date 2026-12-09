import data from './data.json'
import { useNode } from '../../lib/hooks.js'
import { teamTotal } from './logic.js'
import { ROOM } from '../../lib/room.js'
import { matchingTotal } from '../missives/logic.js'

export const ROUNDS = data.rounds
export const BASE = `${ROOM}/games/shodo`

// État partagé de la partie, avec les valeurs par défaut.
export function useGame() {
  const [game, loaded] = useNode(BASE)
  const phase = game?.state?.phase ?? 'lobby'
  const index = game?.state?.round ?? 0
  // Les points de Shodo Matching comptent aussi ici : ce sont les deux seuls jeux à partager leurs scores.
  const [matching] = useNode(`${ROOM}/games/missives/scores`)
  const carried = (team) => matchingTotal(matching, team)
  const total = (team) => carried(team) + teamTotal(ROUNDS, game, team)
  return { game, loaded, phase, index, round: ROUNDS[index], revealed: game?.state?.revealed ?? 0, carried, total, matchingPlayed: !!matching }
}

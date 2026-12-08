import { useNode } from '../../lib/hooks.js'
import { normalize } from './logic.js'
import Stage from './Stage.jsx'
import { ROOM } from '../../lib/room.js'

export default function SpinAndGreedHost() {
  const [state, loaded] = useNode(`${ROOM}/games/greed/state`)
  return loaded ? <Stage state={normalize(state)} /> : null
}

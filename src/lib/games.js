import MissivesAdmin from '../games/missives/Admin.jsx'
import MissivesPlayer from '../games/missives/Player.jsx'
import MissivesHost from '../games/missives/Host.jsx'
import CspAdmin from '../games/connaitre-son-peuple/Admin.jsx'
import CspPlayer from '../games/connaitre-son-peuple/Player.jsx'
import CspHost from '../games/connaitre-son-peuple/Host.jsx'

// Chaque jeu : { id, title, Admin, Player, Host } – props communes : { code, roster, players, pid? }
export const GAMES = [
  { id: 'missives', title: 'Les Missives secrètes', Admin: MissivesAdmin, Player: MissivesPlayer, Host: MissivesHost },
  { id: 'csp', title: 'Connaître son peuple', Admin: CspAdmin, Player: CspPlayer, Host: CspHost },
]

export const getGame = (id) => GAMES.find((g) => g.id === id)

import MissivesAdmin from '../games/missives/Admin.jsx'
import MissivesPlayer from '../games/missives/Player.jsx'
import MissivesHost from '../games/missives/Host.jsx'
import CspAdmin from '../games/connaitre-son-peuple/Admin.jsx'
import CspPlayer from '../games/connaitre-son-peuple/Player.jsx'
import CspHost from '../games/connaitre-son-peuple/Host.jsx'
import GreedAdmin from '../games/spin-and-greed/Admin.jsx'
import GreedPlayer from '../games/spin-and-greed/Player.jsx'
import GreedHost from '../games/spin-and-greed/Host.jsx'
import ShodoAdmin from '../games/shodo-en-or/Admin.jsx'
import ShodoPlayer from '../games/shodo-en-or/Player.jsx'
import ShodoHost from '../games/shodo-en-or/Host.jsx'

// Chaque jeu : { id, title, Admin, Player, Host } – props communes : { roster, players, pid? }
export const GAMES = [
  { id: 'missives', title: 'Les Missives secrètes', Admin: MissivesAdmin, Player: MissivesPlayer, Host: MissivesHost },
  { id: 'csp', title: 'Connaître son peuple', Admin: CspAdmin, Player: CspPlayer, Host: CspHost },
  { id: 'greed', title: 'Spin and Greed', Admin: GreedAdmin, Player: GreedPlayer, Host: GreedHost },
  { id: 'shodo', title: 'Shodo en or', Admin: ShodoAdmin, Player: ShodoPlayer, Host: ShodoHost },
]

export const getGame = (id) => GAMES.find((g) => g.id === id)

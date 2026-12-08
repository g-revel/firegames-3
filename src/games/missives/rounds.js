import data from './data2.json'

const files = import.meta.glob('./images/*.jpg', { eager: true, query: '?url', import: 'default' })

export const PEOPLE = data.people

// Ordre de révélation à l'écran : alphabétique.
export const REVEAL_ORDER = [...PEOPLE].sort((a, b) => a.name.localeCompare(b.name)).map((p) => p.id)

// Les deux manches ; la clé correspond au champ de data2.json.
export const ROUNDS = {
  music: { label: 'Musique', favorite: 'artiste ou groupe préféré' },
  film: { label: 'Films', favorite: 'film préféré' },
}

export const roundKey = (state) => (state?.round in ROUNDS ? state.round : 'music')

// L'artiste ou le film préféré d'une personne. La musique n'a pas d'image.
export function favorite(personId, round) {
  const item = PEOPLE.find((p) => p.id === personId)?.[round]
  return item ? { title: item.title, url: item.image ? files[`./images/${item.image}`] : null } : null
}

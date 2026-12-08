import data from './data.json'

const files = import.meta.glob('./images/*.{png,jpg,jpeg,webp,gif,svg}', { eager: true, query: '?url', import: 'default' })

export const imageUrl = (name) => files[`./images/${name}`] ?? null
export const THEMES = data.themes
export const THEME_IDS = THEMES.map((t) => t.id)
export const getTheme = (id) => THEMES.find((t) => t.id === id)

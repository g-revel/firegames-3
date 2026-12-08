// Décor de Noël des écrans projetés, purement visuel. Les valeurs « aléatoires » dérivent de l'index
// pour rester stables d'un rendu à l'autre.
import './christmas.css'

const spread = (i, seed) => (Math.sin(i * 12.9898 + seed) * 43758.5453 % 1 + 1) % 1

export function Snow({ count = 120 }) {
  return (
    <div className="xmas-snow" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const size = 0.4 + spread(i, 1) * 1.1
        const duration = 8 + spread(i, 2) * 12
        return (
          <span
            key={i}
            style={{
              left: `${spread(i, 3) * 100}%`,
              width: `${size}vh`,
              height: `${size}vh`,
              opacity: 0.4 + spread(i, 4) * 0.5,
              animationDuration: `${duration}s`,
              animationDelay: `-${spread(i, 5) * duration}s`,
              '--drift': `${(spread(i, 6) - 0.5) * 14}vw`,
            }}
          />
        )
      })}
    </div>
  )
}

export function Garland() {
  return (
    <div className="xmas-garland" aria-hidden="true">
      {Array.from({ length: 40 }, (_, i) => <span key={i} />)}
    </div>
  )
}

export function Sleigh() {
  return <div className="xmas-sleigh" aria-hidden="true">🦌🦌🦌🦌🛷🎅</div>
}

// Pluie de cadeaux quand une équipe marque.
export function Celebration() {
  const items = ['🎁', '⭐', '🎄', '🪙', '❄️']
  return (
    <div className="xmas-celebration" aria-hidden="true">
      {Array.from({ length: 50 }, (_, i) => (
        <span key={i} style={{ left: `${spread(i, 7) * 100}%`, animationDelay: `${spread(i, 8) * 1.5}s`, animationDuration: `${2 + spread(i, 9) * 2}s` }}>
          {items[i % items.length]}
        </span>
      ))}
    </div>
  )
}

// Fond des écrans projetés (hors Spin and Greed, qui a le sien) : ciel étoilé, sapins et neige.
export function Scenery() {
  return (
    <div className="xmas-scenery" aria-hidden="true">
      {Array.from({ length: 45 }, (_, i) => (
        <i key={i} className="xmas-star" style={{ left: `${spread(i, 10) * 100}%`, top: `${spread(i, 11) * 75}%`, animationDelay: `-${spread(i, 12) * 3}s` }} />
      ))}
      <div className="xmas-ground" />
      <div className="xmas-corner left">
        <span className="xmas-tree big">🎄</span><span className="xmas-tree">🎄</span><span className="xmas-gift">🎁</span>
      </div>
      <div className="xmas-corner right">
        <span className="xmas-gift">🎁</span><span className="xmas-snowman">⛄</span><span className="xmas-tree big">🎄</span>
      </div>
    </div>
  )
}

// Décor des téléphones : fixe, sans neige ni animation, pour ne pas gêner la saisie.
export function PlayerScenery() {
  return (
    <div className="xmas-phone" aria-hidden="true">
      <div className="xmas-lights">{Array.from({ length: 14 }, (_, i) => <i key={i} />)}</div>
      <div className="xmas-hill" />
      <span className="left">🎄🎁</span>
      <span className="right">⛄🎄</span>
    </div>
  )
}

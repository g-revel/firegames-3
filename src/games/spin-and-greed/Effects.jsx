// Décor de Noël, purement visuel. Les valeurs « aléatoires » dérivent de l'index
// pour rester stables d'un rendu à l'autre.
const spread = (i, seed) => (Math.sin(i * 12.9898 + seed) * 43758.5453 % 1 + 1) % 1

export function Snow({ count = 120 }) {
  return (
    <div className="sg-snow" aria-hidden="true">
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
    <div className="sg-garland" aria-hidden="true">
      {Array.from({ length: 40 }, (_, i) => <span key={i} />)}
    </div>
  )
}

export function Sleigh() {
  return <div className="sg-sleigh" aria-hidden="true">🦌🦌🦌🦌🛷🎅</div>
}

// Pluie de cadeaux quand une équipe marque.
export function Celebration() {
  const items = ['🎁', '⭐', '🎄', '🪙', '❄️']
  return (
    <div className="sg-celebration" aria-hidden="true">
      {Array.from({ length: 50 }, (_, i) => (
        <span key={i} style={{ left: `${spread(i, 7) * 100}%`, animationDelay: `${spread(i, 8) * 1.5}s`, animationDuration: `${2 + spread(i, 9) * 2}s` }}>
          {items[i % items.length]}
        </span>
      ))}
    </div>
  )
}

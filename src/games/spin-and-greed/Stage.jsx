import { useEffect, useState } from 'react'
import logo from './SpinAndGreed.png'
import { ROSTER, TEAMS, teamMembers } from '../../lib/room.js'
import { REINDEER } from './reindeer/index.js'
import { jokerCount, pointsFor, SCORING } from './logic.js'
import { rouletteSteps } from './roulette.js'
import { THEMES, THEME_IDS, getTheme, imageUrl } from './theme.js'
import { useSpinning, SPIN_MS } from './useSpinning.js'
import { Snow, Garland, Sleigh, Celebration } from '../../components/ChristmasEffects.jsx'
import './style.css'

// Écran projeté : purement affichage, tout est piloté depuis l'admin.
export default function Stage({ state }) {
  const spinning = useSpinning(state)
  return (
    <div className="sg">
      <Garland />
      <Sleigh />
      <Scores state={state} />
      <div className="sg-main">
        <div className="sg-side">
          <Reminder label="Thème" points={SCORING.normal} />
          <div className="sg-logo"><img src={logo} alt="Spin and Greed" /></div>
          <Reminder label="★ Joker" points={SCORING.joker} joker />
          <div className="sg-banner">{banner(state, spinning)}</div>
        </div>
        <Grid state={state} spinning={spinning} />
        <Lever key={spinning ? state.spinId : 'idle'} pulled={spinning} />
      </div>
      {state.snow && <Snow />}
      {state.current && <Modal state={state} />}
      {state.phase === 'end' && <Ranking state={state} />}
    </div>
  )
}

function banner(state, spinning) {
  if (state.phase === 'end') return 'Partie terminée'
  if (spinning) return 'Tirage des jokers…'
  if (state.phase === 'spin') return `Manche ${state.round} : actionnez la manivelle`
  return `Manche ${state.round} : à ${state.teams[state.turn]} de jouer`
}

function Scores({ state }) {
  return (
    <div className="sg-scores">
      {state.teams.map((name, i) => (
        <div key={i} className={`sg-team ${i === state.turn && state.phase !== 'end' ? 'active' : ''}`}>
          <img src={REINDEER[i]} alt="" />
          <span className="sg-team-name">
            {name}
            <small>{teamMembers(TEAMS[i]).map((id) => ROSTER[id].name).join(' · ')}</small>
          </span>
          <strong>{state.scores[i]}</strong>
        </div>
      ))}
    </div>
  )
}

function Reminder({ label, points, joker }) {
  return (
    <div className={`sg-reminder ${joker ? 'joker' : ''}`}>
      <b>{label}</b>
      <span>1 réponse : {points.q1} pt{points.q1 > 1 ? 's' : ''}</span>
      <span>2 réponses : {points.q2} pts</span>
    </div>
  )
}

// Surbrillance qui saute de case en case en ralentissant pendant la durée du tirage.
function useRoulette(spinning, done) {
  const [lit, setLit] = useState([])
  const remaining = THEME_IDS.filter((id) => !(id in done)).join()
  useEffect(() => {
    if (!spinning) return undefined
    const ids = remaining.split(',')
    const timers = rouletteSteps(ids, jokerCount(ids.length), SPIN_MS)
      .map((step) => setTimeout(() => setLit(step.lit), step.at))
    return () => {
      timers.forEach(clearTimeout)
      setLit([])
    }
  }, [spinning, remaining])
  return lit
}

function Grid({ state, spinning }) {
  const roulette = useRoulette(spinning, state.done)
  const jokers = state.jokers ?? []
  // Pendant le tirage : simple allumage (`lit`). Les effets joker n'arrivent qu'à la fin.
  return (
    <div className="sg-grid">
      {THEMES.map((t, i) => {
        const done = t.id in state.done
        return (
          <div key={t.id} className={`sg-cell ${done ? 'done' : ''} ${spinning && roulette.includes(t.id) ? 'lit' : ''} ${!spinning && !done && jokers.includes(t.id) ? 'gold' : ''}`}>
            <Picture file={t.image} label={t.name} />
            <span className="sg-number">{i + 1}</span>
          </div>
        )
      })}
    </div>
  )
}

function Picture({ file, label }) {
  const url = imageUrl(file)
  return url ? <img src={url} alt={label} /> : <div className="sg-placeholder">?</div>
}

function Lever({ pulled }) {
  return (
    <div className={`sg-lever ${pulled ? 'pulled' : ''}`} aria-hidden="true">
      <div className="sg-arm"><div className="sg-ball" /><div className="sg-rod" /></div>
      <div className="sg-base" />
    </div>
  )
}

function Modal({ state }) {
  const theme = getTheme(state.current)
  if (!theme) return null
  const { phase } = state
  const joker = state.jokers?.includes(theme.id)
  // Après une 2e question, `prev` indique que le résultat porte sur elle.
  const previous = phase === 'result' && state.prev ? JSON.parse(state.prev).phase : phase
  const second = ['q2', 'a2'].includes(previous)
  const question = second ? theme.q2 : theme.q1

  return (
    <div className="sg-overlay">
      {phase === 'result' && state.gain > 0 && <Celebration />}
      <div className={`sg-modal ${joker ? 'gold' : ''}`}>
        <div className="sg-title">
          {second ? theme.q2.name : theme.name}
          {joker && <span className="sg-badge">Joker</span>}
        </div>

        {phase === 'offer' ? (
          <>
            <div className="sg-preview"><Picture file={theme.q2.image} label={theme.q2.name} /></div>
            <h2>{theme.q2.name}</h2>
            <p className="sg-text">Greed ou pas greed ?</p>
            <p className="sg-stakes">
              Stop : <b>{pointsFor('q1', joker)} pt</b> assuré(s) · Greed : <b>{pointsFor('q2', joker)} pts</b> ou <b>rien</b>
            </p>
          </>
        ) : (
          <>
            <div className="sg-preview"><Picture file={second ? theme.q2.image : theme.image} label={theme.name} /></div>
            <p className="sg-text">{question.question}</p>
            {['a1', 'a2', 'result'].includes(phase) && <p className="sg-answer">{question.answer}</p>}
          </>
        )}

        {phase === 'result' && (
          <p className={`sg-gain ${state.gain > 0 ? 'win' : 'lose'}`}>
            {state.teams[state.turn]} : {state.gain > 0 ? `+${state.gain} point(s)` : 'aucun point'}
          </p>
        )}
      </div>
    </div>
  )
}

function Ranking({ state }) {
  const rows = state.teams.map((name, i) => ({ name, score: state.scores[i], image: REINDEER[i] })).sort((a, b) => b.score - a.score)
  return (
    <div className="sg-overlay">
      <Celebration />
      <div className="sg-modal gold">
        <div className="sg-title">Classement final</div>
        {rows.map((r, i) => (
          <div key={i} className="score-line"><span className="sg-rank"><img src={r.image} alt="" />{r.name}</span><strong>{r.score}</strong></div>
        ))}
      </div>
    </div>
  )
}

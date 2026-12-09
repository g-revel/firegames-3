import { describe, it, expect } from 'vitest'
import data from './data.json'
import { board, matchAnswer, matches, orderScore, roundScore, scoringRule, teamTotal, toJudge } from './logic.js'

const [raclette, celebrations, musique, glace, pates, technos, noel] = data.rounds
const answer = (values, extra) => ({ submitted: true, values, ...extra })

describe('shodo en or', () => {
  it('7 manches, Noël en dernier, réponses rangées de la plus citée à la moins citée', () => {
    expect(data.rounds).toHaveLength(7)
    expect(data.rounds.at(-1).id).toBe('noel')
    for (const r of data.rounds) expect(board(r).map((a) => a.label)).toEqual(r.answers.map((a) => a.label))
  })

  it('reconnaît accents, pluriels, alias et petites fautes', () => {
    expect(matchAnswer(noel, ' CADEAUX ')).toBe(0)
    expect(matchAnswer(noel, 'famile')).toBe(1)
    expect(matchAnswer(technos, 'TS')).toBe(1)
    expect(matchAnswer(technos, 'JavaScript')).toBe(-1)
    expect(matchAnswer(musique, 'Joyeux anniversaire')).toBe(0)
    expect(matchAnswer(glace, 'vanille')).toBe(-1)
  })

  it('un doublon ne compte qu\'une fois et la correction de l\'organisateur prime', () => {
    expect(matches(musique, answer(['happy birthday', 'Joyeux anniversaire', 'zzz']))).toEqual([0, -1, -1])
    expect(matches(musique, answer(['zzz', '', '']), { a0: 2 })).toEqual([2, -1, -1])
    expect(matches(musique, answer(['happy birthday', '', '']), { a0: -1 })).toEqual([-1, -1, -1])
  })

  it('Noël : 1 point par réponse, 1 de plus à la bonne place ; pâtes : 1 par type', () => {
    expect(roundScore(noel, answer(['cadeau', 'famille', 'repas', 'neige', 'chocolat', 'sapin']))).toBe(12)
    expect(roundScore(pates, answer(['spaghetti', 'penne', 'rigatoni', 'coquillettes']))).toBe(4)
    expect(roundScore(pates, answer(['rigatoni', 'penne', '', '']))).toBe(2)
  })

  it('raclette : selon l\'écart', () => {
    expect([12, 11, 14, 9, 8].map((n) => roundScore(raclette, answer([n])))).toEqual([5, 3, 2, 1, 0])
  })

  it('classement : 8 moins les réponses à retirer, ex æquo libres', () => {
    expect(orderScore(celebrations, [0, 1, 3, 2, 5, 4, 7, 6])).toBe(8)
    expect(orderScore(celebrations, [7, 0, 1, 2, 3, 4, 5, 6])).toBe(7)
    expect(orderScore(celebrations, [7, 6, 5, 4, 3, 2, 1, 0])).toBe(2)
  })

  it('musique, glace et technos', () => {
    expect(roundScore(musique, answer(['bohemian rhapsody', 'x', 'all i want for christmas is you']))).toBe(2)
    expect(roundScore(glace, answer(['Pistache']))).toBe(3)
    expect(roundScore(technos, answer(['ts', 'java'], { counts: [6, 7] }))).toBe(8)
    expect(roundScore(technos, answer(['java', 'python'], { counts: [7, 6] }))).toBe(4)
    expect(roundScore(technos, answer(['java', 'ts'], { counts: [6, 7] }))).toBe(4)
    expect(roundScore(technos, answer(['java', 'ts'], { counts: [-1, 8] }))).toBe(2)
    expect(roundScore(technos, answer(['java', 'ts'], { counts: [2, 2] }))).toBe(2)
  })

  it('les réponses écrites attendent la validation de l\'organisateur', () => {
    const game = {
      answers: { glace: { X: answer(['pistache']), Y: answer(['vanille']), Z: { submitted: false } }, raclette: { X: answer([12]) } },
      judged: { glace: { Y: true } },
    }
    expect(toJudge(glace, game, ['X', 'Y', 'Z'])).toEqual(['X'])
    expect(toJudge(raclette, game, ['X'])).toEqual([])
  })

  it('rien sans validation, et le total ne compte que les manches affichées', () => {
    expect(roundScore(glace, { values: ['pistache'] })).toBe(0)
    const game = { answers: { glace: { X: answer(['pistache']) }, raclette: { X: answer([12]) } }, scored: { glace: true } }
    expect(teamTotal(data.rounds, game, 'X')).toBe(3)
  })
})

describe('barème annoncé', () => {
  it('le maximum de chaque manche correspond au maximum réellement atteignable', () => {
    expect(data.rounds.map((r) => scoringRule(r).max)).toEqual([5, 8, 3, 3, 4, 8, 12])
    expect(data.rounds.every((r) => scoringRule(r).text.length > 10)).toBe(true)
  })
})

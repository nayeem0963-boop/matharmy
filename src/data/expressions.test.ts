import { describe, expect, it } from 'vitest'
import {
  FREE_START,
  MAX_A,
  MAX_B,
  MAX_N,
  clampState,
  exprChallenges,
  exprText,
  isExprSolved,
  isLocked,
  startState,
  valueOf,
  workingText,
  type ExprChallenge,
  type ExprState,
} from './expressions'

const solvedBy = (c: ExprChallenge, s: ExprState) => isExprSolved(c, { stateFor: () => s })
const all: ExprState[] = []
for (let a = 0; a <= MAX_A; a++) for (let b = 0; b <= MAX_B; b++) for (let n = 0; n <= MAX_N; n++) all.push({ a, b, n })

describe('expressions', () => {
  it('writes expressions and working', () => {
    expect(exprText(3, 2)).toBe('3n + 2')
    expect(exprText(1, 5)).toBe('n + 5')
    expect(exprText(4, 0)).toBe('4n')
    expect(exprText(0, 7)).toBe('7')
    expect(workingText({ a: 3, b: 2, n: 4 })).toBe('3 × 4 + 2 = 14')
    expect(workingText({ a: 2, b: 0, n: 7 })).toBe('2 × 7 = 14')
    expect(valueOf(FREE_START)).toBe(14)
  })

  it('keeps every part inside its range', () => {
    expect(clampState({ a: -1, b: 99, n: 4.4 })).toEqual({ a: 0, b: MAX_B, n: 4 })
  })
})

describe('expression challenges', () => {
  it('has 12 with stable unique ids, 4 per tier', () => {
    expect(exprChallenges.map((c) => c.id)).toEqual([
      've-n+3', 've-2n', 've-n+6', 've-3n',
      've-2n+3', 've-4n+1', 've-3n+5', 've-2n+8',
      've-at-4', 've-fits-a', 've-fits-b', 've-is-6n+7',
    ])
    for (const t of ['easy', 'medium', 'hard']) expect(exprChallenges.filter((c) => c.tier === t)).toHaveLength(4)
  })

  it('none is solved at its own start', () => {
    for (const c of exprChallenges) expect(solvedBy(c, startState(c)), c.id).toBe(false)
  })

  it('every challenge can be solved with a state inside the ranges', () => {
    for (const c of exprChallenges) {
      const locked = isLocked(c)
      const candidates = locked ? all.filter((s) => s.a === startState(c).a && s.b === startState(c).b) : all
      expect(candidates.some((s) => solvedBy(c, s)), c.id).toBe(true)
    }
  })

  it('"value" challenges have exactly one n, and it is whole', () => {
    for (const c of exprChallenges.filter((x) => x.rule.type === 'value')) {
      const start = startState(c)
      const ns = all.filter((s) => s.a === start.a && s.b === start.b && solvedBy(c, s)).map((s) => s.n)
      expect(ns, c.id).toHaveLength(1)
    }
  })

  it('a fixed expression cannot be changed to cheat', () => {
    const c = exprChallenges.find((x) => x.id === 've-2n+3')!
    expect(solvedBy(c, { a: 1, b: 3, n: 10 })).toBe(false) // value 13 but the wrong expression
    expect(solvedBy(c, { a: 2, b: 3, n: 5 })).toBe(true)
  })

  it('two-point challenges have one answer, and one point is not enough', () => {
    const c = exprChallenges.find((x) => x.id === 've-fits-a')!
    expect(all.filter((s) => s.n === 0 && solvedBy(c, s))).toEqual([{ a: 3, b: 5, n: 0 }])
    expect(solvedBy(c, { a: 1, b: 9, n: 2 })).toBe(false) // equals 11 at n = 2 only
  })
})

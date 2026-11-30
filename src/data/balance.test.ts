import { describe, expect, it } from 'vitest'
import {
  FREE_PUZZLES,
  PUZZLES,
  DEFAULT_PUZZLE,
  answerOf,
  applyOp,
  balanceChallenges,
  eqText,
  fewestMoves,
  isBalanceSolved,
  isBalanced,
  isSolvedEq,
  solutionOf,
  whyNot,
  type Eq,
  type Op,
} from './balance'

describe('balance maths', () => {
  it('every puzzle balances at its hidden x', () => {
    for (const [id, p] of Object.entries(PUZZLES)) {
      expect(isBalanced(p.eq, p.x), id).toBe(true)
      expect(solutionOf(p.eq), id).toBe(p.x)
    }
  })

  it('writes equations', () => {
    expect(eqText({ a: 2, b: 3, c: 0, d: 11 })).toBe('2x + 3 = 11')
    expect(eqText({ a: 1, b: 0, c: 0, d: 4 })).toBe('x = 4')
    expect(eqText({ a: 3, b: 2, c: 1, d: 10 })).toBe('3x + 2 = x + 10')
  })

  it('refuses moves that go below zero or do not share out evenly', () => {
    const e: Eq = { a: 2, b: 3, c: 0, d: 11 }
    expect(whyNot(e, { type: 'take-ones', n: 4 })).not.toBeNull()
    expect(whyNot(e, { type: 'take-x', n: 1 })).not.toBeNull()
    expect(whyNot(e, { type: 'divide', n: 2 })).not.toBeNull()
    expect(applyOp(e, { type: 'divide', n: 2 })).toEqual(e)
    expect(whyNot(e, { type: 'take-ones', n: 3 })).toBeNull()
  })

  it('every legal move keeps the scale balanced at x', () => {
    for (const p of Object.values(PUZZLES)) {
      let e = p.eq
      const ops: Op[] = [
        { type: 'add-ones', n: 2 },
        { type: 'add-x', n: 1 },
        { type: 'take-x', n: 1 },
        { type: 'take-ones', n: 2 },
        { type: 'divide', n: 2 },
        { type: 'divide', n: 3 },
      ]
      for (const op of ops) {
        e = applyOp(e, op)
        expect(isBalanced(e, p.x)).toBe(true)
      }
    }
  })

  it('knows when x is alone, on either side', () => {
    expect(isSolvedEq({ a: 1, b: 0, c: 0, d: 5 })).toBe(true)
    expect(isSolvedEq({ a: 0, b: 6, c: 1, d: 0 })).toBe(true)
    expect(isSolvedEq({ a: 1, b: 1, c: 0, d: 5 })).toBe(false)
    expect(answerOf({ a: 0, b: 6, c: 1, d: 0 })).toBe(6)
  })

  it('solving each puzzle really gives its hidden x', () => {
    for (const [id, p] of Object.entries(PUZZLES)) {
      let e = p.eq
      for (let i = 0; i < 10 && !isSolvedEq(e); i++) {
        const next = [
          { type: 'take-x', n: Math.min(e.a, e.c) } as Op,
          { type: 'take-ones', n: Math.min(e.b, e.d) } as Op,
          { type: 'divide', n: Math.max(e.a, e.c) } as Op,
        ].find((op) => op.n > (op.type === 'divide' ? 1 : 0) && !whyNot(e, op))
        if (!next) break
        e = applyOp(e, next)
      }
      expect(answerOf(e), id).toBe(p.x)
    }
  })
})

describe('balance challenges', () => {
  it('has 12 with unique ids, 4 per tier', () => {
    expect(new Set(balanceChallenges.map((c) => c.id)).size).toBe(12)
    for (const t of ['easy', 'medium', 'hard']) expect(balanceChallenges.filter((c) => c.tier === t)).toHaveLength(4)
  })

  it('keeps stable ids', () => {
    expect(balanceChallenges.map((c) => c.id)).toEqual([
      'ba-add-4', 'ba-times-2', 'ba-add-2', 'ba-times-3',
      'ba-two-a', 'ba-two-b', 'ba-two-c', 'ba-two-fast',
      'ba-both-a', 'ba-both-b', 'ba-both-fast', 'ba-both-flip',
    ])
  })

  it('every challenge can be solved, and within its move limit', () => {
    for (const c of balanceChallenges) {
      const best = fewestMoves(PUZZLES[c.puzzle].eq)
      expect(best, c.id).not.toBeNull()
      if (c.maxMoves !== undefined) expect(best!, c.id).toBeLessThanOrEqual(c.maxMoves)
    }
  })

  it('no challenge or free puzzle starts solved', () => {
    for (const c of balanceChallenges) {
      expect(isBalanceSolved(c, { stateFor: () => ({ eq: PUZZLES[c.puzzle].eq, moves: 0 }) }), c.id).toBe(false)
    }
    for (const id of FREE_PUZZLES) expect(isSolvedEq(PUZZLES[id].eq)).toBe(false)
    expect(FREE_PUZZLES).toContain(DEFAULT_PUZZLE)
  })

  it('a move limit rejects slow solutions', () => {
    const c = balanceChallenges.find((x) => x.id === 'ba-two-fast')!
    const solved: Eq = { a: 1, b: 0, c: 0, d: 5 }
    expect(isBalanceSolved(c, { stateFor: () => ({ eq: solved, moves: 2 }) })).toBe(true)
    expect(isBalanceSolved(c, { stateFor: () => ({ eq: solved, moves: 3 }) })).toBe(false)
  })
})

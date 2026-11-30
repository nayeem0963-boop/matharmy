import type { Tier } from './challenges'

/**
 * Algebraic Balance: a scale with  a·x + b  on the left and  c·x + d  on the right.
 * Every move does the same thing to both sides, so the scale stays level, until x
 * is on its own. Pure maths; the scene and panel only draw and call this.
 */

export interface Eq {
  /** x blocks and loose ones on the left. */
  a: number
  b: number
  /** x blocks and loose ones on the right. */
  c: number
  d: number
}

export type Op =
  | { type: 'add-ones' | 'take-ones' | 'add-x' | 'take-x' | 'divide'; n: number }

export type OpType = Op['type']

export const OP_LABELS: Record<OpType, string> = {
  'take-ones': 'Take away',
  'add-ones': 'Add',
  'take-x': 'Take away x',
  'add-x': 'Add x',
  divide: 'Divide by',
}

export const MAX_AMOUNT = 12

/** The value of x that makes the scale balance. */
export function solutionOf(e: Eq): number | null {
  if (e.a === e.c) return null
  return (e.d - e.b) / (e.a - e.c)
}

export function isBalanced(e: Eq, x: number): boolean {
  return e.a * x + e.b === e.c * x + e.d
}

/** Why a move is not allowed (blocks cannot go below zero, a share must come out even), or null. */
export function whyNot(e: Eq, op: Op): string | null {
  const { n } = op
  switch (op.type) {
    case 'take-ones':
      return e.b >= n && e.d >= n ? null : `There are not ${n} loose ones on both sides.`
    case 'take-x':
      return e.a >= n && e.c >= n ? null : `There are not ${n} x on both sides.`
    case 'divide':
      if (n < 2) return 'Divide by 2 or more.'
      return [e.a, e.b, e.c, e.d].every((v) => v % n === 0) ? null : `Everything must share out evenly into ${n}.`
    default:
      return null
  }
}

/** The new equation, or the same one when the move is not allowed. */
export function applyOp(e: Eq, op: Op): Eq {
  if (whyNot(e, op)) return e
  const { n } = op
  switch (op.type) {
    case 'add-ones':
      return { ...e, b: e.b + n, d: e.d + n }
    case 'take-ones':
      return { ...e, b: e.b - n, d: e.d - n }
    case 'add-x':
      return { ...e, a: e.a + n, c: e.c + n }
    case 'take-x':
      return { ...e, a: e.a - n, c: e.c - n }
    case 'divide':
      return { a: e.a / n, b: e.b / n, c: e.c / n, d: e.d / n }
  }
}

/** One side of the scale in words: "2x + 3". */
export function sideText(x: number, ones: number): string {
  const xs = x === 0 ? '' : x === 1 ? 'x' : `${x}x`
  if (x === 0) return String(ones)
  return ones === 0 ? xs : `${xs} + ${ones}`
}

export function eqText(e: Eq): string {
  return `${sideText(e.a, e.b)} = ${sideText(e.c, e.d)}`
}

/** x is alone on one side and the other side is just a number. */
export function isSolvedEq(e: Eq): boolean {
  return (e.a === 1 && e.b === 0 && e.c === 0) || (e.c === 1 && e.d === 0 && e.a === 0)
}

/** The number x is equal to, when solved. */
export function answerOf(e: Eq): number | null {
  if (!isSolvedEq(e)) return null
  return e.a === 1 ? e.d : e.b
}

/** The fewest moves that solve the scale (breadth-first search over every legal move). */
export function fewestMoves(start: Eq): number | null {
  const key = (e: Eq) => `${e.a},${e.b},${e.c},${e.d}`
  const seen = new Set([key(start)])
  let frontier: Eq[] = [start]
  for (let steps = 0; frontier.length > 0 && steps <= 8; steps++) {
    const next: Eq[] = []
    for (const e of frontier) {
      if (isSolvedEq(e)) return steps
      for (const type of ['take-ones', 'take-x', 'divide'] as const) {
        for (let n = type === 'divide' ? 2 : 1; n <= MAX_AMOUNT; n++) {
          const op: Op = { type, n }
          if (whyNot(e, op)) continue
          const result = applyOp(e, op)
          if (!seen.has(key(result))) {
            seen.add(key(result))
            next.push(result)
          }
        }
      }
    }
    frontier = next
  }
  return null
}

/* ---------- Puzzles ---------- */

export interface Puzzle {
  eq: Eq
  /** The hidden number (used by tests; the learner works it out). */
  x: number
}

const p = (a: number, b: number, c: number, d: number, x: number): Puzzle => ({ eq: { a, b, c, d }, x })

export const PUZZLES = {
  // one move
  'x+4=9': p(1, 4, 0, 9, 5),
  '2x=12': p(2, 0, 0, 12, 6),
  'x+2=10': p(1, 2, 0, 10, 8),
  '3x=15': p(3, 0, 0, 15, 5),
  // two moves
  '2x+3=11': p(2, 3, 0, 11, 4),
  '3x+2=17': p(3, 2, 0, 17, 5),
  '4x+2=14': p(4, 2, 0, 14, 3),
  '5x+4=29': p(5, 4, 0, 29, 5),
  // x on both sides
  '3x+2=x+10': p(3, 2, 1, 10, 4),
  '5x+1=2x+16': p(5, 1, 2, 16, 5),
  '4x+1=x+10': p(4, 1, 1, 10, 3),
  '2x+9=5x+3': p(2, 9, 5, 3, 2),
} satisfies Record<string, Puzzle>

export type PuzzleId = keyof typeof PUZZLES

/** Puzzles to explore freely. */
export const FREE_PUZZLES: PuzzleId[] = ['x+4=9', '3x=15', '2x+3=11', '4x+2=14', '3x+2=x+10', '2x+9=5x+3']
export const DEFAULT_PUZZLE: PuzzleId = '2x+3=11'

export function puzzleText(id: PuzzleId): string {
  return eqText(PUZZLES[id].eq)
}

/* ---------- Challenges ---------- */

export interface BalanceChallenge {
  id: string
  tier: Tier
  puzzle: PuzzleId
  /** Must be solved in at most this many moves. */
  maxMoves?: number
  prompt: string
  hint: string
}

export const balanceChallenges: BalanceChallenge[] = [
  { id: 'ba-add-4', tier: 'easy', puzzle: 'x+4=9', prompt: 'Find x: get x on its own in x + 4 = 9.', hint: 'Take 4 away from both sides.' },
  { id: 'ba-times-2', tier: 'easy', puzzle: '2x=12', prompt: 'Find x in 2x = 12.', hint: 'Two equal blocks weigh 12. Divide both sides by 2.' },
  { id: 'ba-add-2', tier: 'easy', puzzle: 'x+2=10', prompt: 'Find x in x + 2 = 10.', hint: 'Take 2 away from both sides.' },
  { id: 'ba-times-3', tier: 'easy', puzzle: '3x=15', prompt: 'Find x in 3x = 15.', hint: 'Divide both sides by 3.' },

  { id: 'ba-two-a', tier: 'medium', puzzle: '2x+3=11', prompt: 'Find x in 2x + 3 = 11.', hint: 'First take the loose ones away, then divide.' },
  { id: 'ba-two-b', tier: 'medium', puzzle: '3x+2=17', prompt: 'Find x in 3x + 2 = 17.', hint: 'Take 2 away from both sides, then divide by 3.' },
  { id: 'ba-two-c', tier: 'medium', puzzle: '4x+2=14', prompt: 'Find x in 4x + 2 = 14.', hint: 'Take 2 away, then divide by 4.' },
  { id: 'ba-two-fast', tier: 'medium', puzzle: '5x+4=29', maxMoves: 2, prompt: 'Find x in 5x + 4 = 29 in only 2 moves.', hint: 'One move to take away, one to divide.' },

  { id: 'ba-both-a', tier: 'hard', puzzle: '3x+2=x+10', prompt: 'Find x in 3x + 2 = x + 10.', hint: 'Take 1 x away from both sides to get the x blocks together.' },
  { id: 'ba-both-b', tier: 'hard', puzzle: '5x+1=2x+16', prompt: 'Find x in 5x + 1 = 2x + 16.', hint: 'Take 2 x away from both sides first.' },
  { id: 'ba-both-fast', tier: 'hard', puzzle: '4x+1=x+10', maxMoves: 3, prompt: 'Find x in 4x + 1 = x + 10 in only 3 moves.', hint: 'Take x away, take the one away, then divide.' },
  { id: 'ba-both-flip', tier: 'hard', puzzle: '2x+9=5x+3', prompt: 'Find x in 2x + 9 = 5x + 3 (x can end up on the right).', hint: 'Take 2 x away so the x blocks are on the right, then the ones, then divide.' },
]

export interface BalanceView {
  /** The equation and the number of moves made on the challenge's own scale. */
  stateFor: (challengeId: string) => { eq: Eq; moves: number }
}

export function isBalanceSolved(c: BalanceChallenge, view: BalanceView): boolean {
  const { eq, moves } = view.stateFor(c.id)
  return isSolvedEq(eq) && (c.maxMoves === undefined || moves <= c.maxMoves)
}

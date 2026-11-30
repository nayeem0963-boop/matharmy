import type { Tier } from './challenges'

/**
 * Variables and Expressions: n groups of a cubes plus b loose cubes, the
 * expression  a·n + b.  Changing n shows what a variable does; changing a and b
 * builds a new expression. Pure maths; the scene and panel only draw and call this.
 */

export interface ExprState {
  a: number
  b: number
  n: number
}

export const MAX_A = 9
export const MAX_B = 20
export const MAX_N = 10

export const valueOf = (s: ExprState) => s.a * s.n + s.b

export function clampState(s: ExprState): ExprState {
  const c = (v: number, max: number) => Math.min(max, Math.max(0, Math.round(v)))
  return { a: c(s.a, MAX_A), b: c(s.b, MAX_B), n: c(s.n, MAX_N) }
}

/** "3n + 2", "n + 5", "4n", "7". */
export function exprText(a: number, b: number): string {
  if (a === 0) return String(b)
  const term = a === 1 ? 'n' : `${a}n`
  return b === 0 ? term : `${term} + ${b}`
}

/** The working with n put in: "3 × 4 + 2 = 14". */
export function workingText(s: ExprState): string {
  if (s.a === 0) return `${s.b}`
  return `${s.a} × ${s.n}${s.b ? ` + ${s.b}` : ''} = ${valueOf(s)}`
}

export const FREE_START: ExprState = { a: 3, b: 2, n: 4 }

/* ---------- Challenges ---------- */

export type ExprRule =
  /** The expression is fixed; choose n so it equals the target. */
  | { type: 'value'; a: number; b: number; target: number }
  /** Build an expression that equals the target when n is this number. */
  | { type: 'at'; n: number; target: number }
  /** Build one expression that matches every pair (n gives value). */
  | { type: 'fits'; points: { n: number; v: number }[] }
  /** Build exactly this expression. */
  | { type: 'is'; a: number; b: number }

export interface ExprChallenge {
  id: string
  tier: Tier
  rule: ExprRule
  prompt: string
  hint: string
}

/** Where a practice starts: a challenge's own fixed expression, or the free-play picture. */
export function startState(c: ExprChallenge | null): ExprState {
  if (!c) return { ...FREE_START }
  if (c.rule.type === 'value') return { a: c.rule.a, b: c.rule.b, n: 0 }
  return { a: 1, b: 0, n: 1 }
}

/** Is the expression locked (only n can change)? */
export const isLocked = (c: ExprChallenge | null) => c?.rule.type === 'value'

export function isExprSolved(c: ExprChallenge, view: { stateFor: (id: string) => ExprState }): boolean {
  const s = view.stateFor(c.id)
  const r = c.rule
  switch (r.type) {
    case 'value':
      return s.a === r.a && s.b === r.b && valueOf(s) === r.target
    case 'at':
      return s.a * r.n + s.b === r.target
    case 'fits':
      return r.points.every((p) => s.a * p.n + s.b === p.v)
    case 'is':
      return s.a === r.a && s.b === r.b
  }
}

export const exprChallenges: ExprChallenge[] = [
  { id: 've-n+3', tier: 'easy', rule: { type: 'value', a: 1, b: 3, target: 9 }, prompt: 'n + 3 should equal 9. What is n?', hint: 'What number plus 3 makes 9?' },
  { id: 've-2n', tier: 'easy', rule: { type: 'value', a: 2, b: 0, target: 14 }, prompt: '2n should equal 14. What is n?', hint: '2n means 2 groups of n.' },
  { id: 've-n+6', tier: 'easy', rule: { type: 'value', a: 1, b: 6, target: 10 }, prompt: 'n + 6 should equal 10. What is n?', hint: 'Take 6 away from 10.' },
  { id: 've-3n', tier: 'easy', rule: { type: 'value', a: 3, b: 0, target: 18 }, prompt: '3n should equal 18. What is n?', hint: '3 groups make 18. How many in each?' },

  { id: 've-2n+3', tier: 'medium', rule: { type: 'value', a: 2, b: 3, target: 13 }, prompt: '2n + 3 should equal 13. What is n?', hint: 'Take the 3 away first: 2n = 10.' },
  { id: 've-4n+1', tier: 'medium', rule: { type: 'value', a: 4, b: 1, target: 17 }, prompt: '4n + 1 should equal 17. What is n?', hint: 'Take 1 away, then share 16 into 4 groups.' },
  { id: 've-3n+5', tier: 'medium', rule: { type: 'value', a: 3, b: 5, target: 26 }, prompt: '3n + 5 should equal 26. What is n?', hint: '3n = 21.' },
  { id: 've-2n+8', tier: 'medium', rule: { type: 'value', a: 2, b: 8, target: 20 }, prompt: '2n + 8 should equal 20. What is n?', hint: '2n = 12.' },

  { id: 've-at-4', tier: 'hard', rule: { type: 'at', n: 4, target: 14 }, prompt: 'Build an expression that equals 14 when n is 4.', hint: 'Try 3 groups of n plus 2: 3 × 4 + 2 = 14. Other answers work too.' },
  { id: 've-fits-a', tier: 'hard', rule: { type: 'fits', points: [{ n: 2, v: 11 }, { n: 5, v: 20 }] }, prompt: 'Build one expression that equals 11 when n is 2 and 20 when n is 5.', hint: 'From n = 2 to n = 5 the total rises by 9. How much for each step of n?' },
  { id: 've-fits-b', tier: 'hard', rule: { type: 'fits', points: [{ n: 1, v: 9 }, { n: 4, v: 21 }] }, prompt: 'Build one expression that equals 9 when n is 1 and 21 when n is 4.', hint: 'Three steps of n add 12 to the total, so each step adds 4.' },
  { id: 've-is-6n+7', tier: 'hard', rule: { type: 'is', a: 6, b: 7 }, prompt: 'Build "7 more than 6 groups of n".', hint: '6 groups of n is 6n, then add 7.' },
]

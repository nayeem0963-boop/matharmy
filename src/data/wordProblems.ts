import type { Tier } from './challenges'

/**
 * Word Problems: a short story, the numbers in it, and an answer worked out in
 * three choices: which two numbers, which operation, and what the answer is.
 * Some stories carry a number that is not needed. Pure maths; the scene and
 * panel only draw and call this.
 */

export type Operation = '+' | '−' | '×' | '÷'
export const OPERATIONS: Operation[] = ['+', '−', '×', '÷']

export const OPERATION_NAMES: Record<Operation, string> = {
  '+': 'add',
  '−': 'take away',
  '×': 'multiply',
  '÷': 'divide',
}

export const MAX_ANSWER = 200

export interface WorkState {
  /** The first and second number picked from the story (null until picked). */
  x: number | null
  y: number | null
  op: Operation | null
  answer: number
}

export const EMPTY_WORK: WorkState = { x: null, y: null, op: null, answer: 0 }

export function compute(x: number, op: Operation, y: number): number | null {
  switch (op) {
    case '+':
      return x + y
    case '−':
      return x >= y ? x - y : null
    case '×':
      return x * y
    case '÷':
      return y > 0 && x % y === 0 ? x / y : null
  }
}

export function equationText(s: WorkState): string {
  const left = `${s.x ?? '?'} ${s.op ?? '?'} ${s.y ?? '?'}`
  return s.x !== null && s.y !== null && s.op !== null ? `${left} = ${s.answer}` : `${left} = ?`
}

/* ---------- The stories ---------- */

export interface WordProblem {
  id: string
  tier: Tier
  story: string
  /** Every number in the story, in order (some may not be needed). */
  numbers: number[]
  /** The two numbers to use, as they go in the calculation. */
  x: number
  y: number
  op: Operation
  answer: number
  hint: string
}

const make = (
  id: string,
  tier: Tier,
  story: string,
  numbers: number[],
  x: number,
  op: Operation,
  y: number,
  hint: string,
): WordProblem => ({ id, tier, story, numbers, x, y, op, answer: compute(x, op, y)!, hint })

export const wordProblems: WordProblem[] = [
  make('wp-apples', 'easy', 'Mia has 8 apples. She picks 5 more. How many apples does she have now?', [8, 5], 8, '+', 5, '“More” means the amounts join together.'),
  make('wp-birds', 'easy', '12 birds sit on a wall. 7 fly away. How many birds are left?', [12, 7], 12, '−', 7, '“Fly away” and “left” mean taking away.'),
  make('wp-stickers', 'easy', 'Sam has 24 stickers. His friend gives him 15 more. How many stickers does Sam have now?', [24, 15], 24, '+', 15, 'Getting more means adding.'),
  make('wp-cookies', 'easy', 'A tray has 30 cookies. 12 are eaten. How many cookies are left?', [30, 12], 30, '−', 12, 'Start with all of them, then take the eaten ones away.'),

  make('wp-pencils', 'medium', 'There are 6 boxes. Each box holds 4 pencils. How many pencils are there?', [6, 4], 6, '×', 4, 'Equal groups: 6 groups of 4.'),
  make('wp-sweets', 'medium', '35 sweets are shared equally among 5 children. How many sweets does each child get?', [35, 5], 35, '÷', 5, 'Sharing equally means dividing.'),
  make('wp-chairs', 'medium', 'A hall has 8 rows of 9 chairs. How many chairs are there?', [8, 9], 8, '×', 9, 'Rows of the same size: 8 groups of 9.'),
  make('wp-bags', 'medium', '48 apples are packed into bags of 6. How many bags are needed?', [48, 6], 48, '÷', 6, 'How many 6s fit into 48?'),

  make('wp-rolls', 'hard', 'A baker has 3 ovens. She bakes 7 trays of 12 rolls. How many rolls does she bake?', [3, 7, 12], 7, '×', 12, 'One number is not needed. Which two make the groups?'),
  make('wp-compare', 'hard', 'Anna has 45 stickers. That is 18 more than Ben has. How many stickers does Ben have?', [45, 18], 45, '−', 18, 'Anna has more, so Ben has 18 fewer than her.'),
  make('wp-rope', 'hard', 'A rope is 150 cm long. It is cut into pieces that are each 25 cm long. How many pieces are there?', [150, 25], 150, '÷', 25, 'How many 25s fit into 150?'),
  make('wp-bus', 'hard', 'A school has 4 buses. Each bus carries 35 children, and 6 teachers come too. How many children are there?', [4, 35, 6], 4, '×', 35, 'The teachers are not children. Ignore that number.'),
]

export const getProblem = (id: string) => wordProblems.find((p) => p.id === id)!

/** Right numbers (in order for − and ÷), right operation and right answer. */
export function isWorkCorrect(p: WordProblem, s: WorkState): boolean {
  if (s.x === null || s.y === null || s.op !== p.op || s.answer !== p.answer) return false
  const same = s.x === p.x && s.y === p.y
  const swapped = s.x === p.y && s.y === p.x
  return same || ((p.op === '+' || p.op === '×') && swapped)
}

/** Right numbers and operation, whatever the answer. */
export function isSetupCorrect(p: WordProblem, s: WorkState): boolean {
  return isWorkCorrect(p, { ...s, answer: p.answer })
}

export interface WordView {
  stateFor: (id: string) => WorkState
}

export function isWordSolved(p: WordProblem, view: WordView): boolean {
  return isWorkCorrect(p, view.stateFor(p.id))
}

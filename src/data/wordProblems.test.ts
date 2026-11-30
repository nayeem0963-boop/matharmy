import { describe, expect, it } from 'vitest'
import {
  EMPTY_WORK,
  MAX_ANSWER,
  compute,
  equationText,
  isSetupCorrect,
  isWorkCorrect,
  isWordSolved,
  wordProblems,
  type WorkState,
} from './wordProblems'

const get = (id: string) => wordProblems.find((p) => p.id === id)!

describe('word problems maths', () => {
  it('computes, refusing sums with no whole answer', () => {
    expect(compute(8, '+', 5)).toBe(13)
    expect(compute(12, '−', 7)).toBe(5)
    expect(compute(7, '−', 12)).toBeNull()
    expect(compute(6, '×', 4)).toBe(24)
    expect(compute(35, '÷', 5)).toBe(7)
    expect(compute(36, '÷', 5)).toBeNull()
    expect(compute(6, '÷', 0)).toBeNull()
  })

  it('writes the equation as it is built', () => {
    expect(equationText(EMPTY_WORK)).toBe('? ? ? = ?')
    expect(equationText({ x: 12, y: null, op: '−', answer: 0 })).toBe('12 − ? = ?')
    expect(equationText({ x: 12, y: 7, op: '−', answer: 5 })).toBe('12 − 7 = 5')
  })
})

describe('the stories', () => {
  it('has 12 with stable unique ids, 4 per tier', () => {
    expect(wordProblems.map((p) => p.id)).toEqual([
      'wp-apples', 'wp-birds', 'wp-stickers', 'wp-cookies',
      'wp-pencils', 'wp-sweets', 'wp-chairs', 'wp-bags',
      'wp-rolls', 'wp-compare', 'wp-rope', 'wp-bus',
    ])
    for (const t of ['easy', 'medium', 'hard']) expect(wordProblems.filter((p) => p.tier === t)).toHaveLength(4)
  })

  it('every answer is a whole number inside the answer range', () => {
    for (const p of wordProblems) {
      expect(Number.isInteger(p.answer), p.id).toBe(true)
      expect(p.answer, p.id).toBeGreaterThan(0)
      expect(p.answer, p.id).toBeLessThanOrEqual(MAX_ANSWER)
    }
  })

  it('every number used is in the story text, and the story numbers are all different', () => {
    for (const p of wordProblems) {
      expect(new Set(p.numbers).size, p.id).toBe(p.numbers.length)
      expect(p.numbers, p.id).toContain(p.x)
      expect(p.numbers, p.id).toContain(p.y)
      for (const n of p.numbers) expect(p.story, p.id).toMatch(new RegExp(`\\b${n}\\b`))
    }
  })

  it('hard stories hold a number that is not needed', () => {
    expect(get('wp-rolls').numbers.length).toBe(3)
    expect(get('wp-bus').numbers.length).toBe(3)
  })

  it('none is solved from an empty start', () => {
    for (const p of wordProblems) expect(isWordSolved(p, { stateFor: () => EMPTY_WORK }), p.id).toBe(false)
  })
})

describe('checking the work', () => {
  const rolls = get('wp-rolls')
  const good: WorkState = { x: 7, y: 12, op: '×', answer: 84 }

  it('accepts the right numbers, operation and answer', () => {
    expect(isWorkCorrect(rolls, good)).toBe(true)
  })

  it('accepts either order for + and ×, but not for − and ÷', () => {
    expect(isWorkCorrect(rolls, { ...good, x: 12, y: 7 })).toBe(true)
    const birds = get('wp-birds')
    expect(isWorkCorrect(birds, { x: 12, y: 7, op: '−', answer: 5 })).toBe(true)
    expect(isWorkCorrect(birds, { x: 7, y: 12, op: '−', answer: 5 })).toBe(false)
    const sweets = get('wp-sweets')
    expect(isWorkCorrect(sweets, { x: 5, y: 35, op: '÷', answer: 7 })).toBe(false)
  })

  it('rejects a wrong number, operation or answer, and the unneeded number', () => {
    expect(isWorkCorrect(rolls, { ...good, x: 3, y: 12, answer: 36 })).toBe(false)
    expect(isWorkCorrect(rolls, { ...good, op: '+', answer: 19 })).toBe(false)
    expect(isWorkCorrect(rolls, { ...good, answer: 83 })).toBe(false)
    expect(isWorkCorrect(rolls, { ...good, x: null })).toBe(false)
  })

  it('tells a good set-up from a good answer', () => {
    expect(isSetupCorrect(rolls, { ...good, answer: 0 })).toBe(true)
    expect(isSetupCorrect(rolls, { ...good, op: '+', answer: 0 })).toBe(false)
  })
})

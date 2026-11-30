import { describe, expect, it } from 'vitest'
import {
  MAX_MM,
  START_MM,
  clampMm,
  cmMmText,
  cmText,
  isLengthSolved,
  lengthChallenges,
  mText,
  mmText,
} from './measurement'

describe('length units', () => {
  it('writes the same length in every unit', () => {
    expect(mmText(45)).toBe('45 mm')
    expect(cmText(45)).toBe('4.5 cm')
    expect(cmText(120)).toBe('12 cm')
    expect(mText(45)).toBe('0.045 m')
    expect(mText(250)).toBe('0.25 m')
    expect(mText(300)).toBe('0.3 m')
    expect(cmMmText(45)).toBe('4 cm 5 mm')
    expect(cmMmText(70)).toBe('7 cm')
    expect(cmMmText(5)).toBe('5 mm')
  })

  it('keeps the length on the ruler', () => {
    expect(clampMm(-4)).toBe(0)
    expect(clampMm(999)).toBe(MAX_MM)
    expect(clampMm(12.6)).toBe(13)
  })
})

describe('length challenges', () => {
  const view = (mm: number) => ({ lengthFor: () => mm })
  const get = (id: string) => lengthChallenges.find((c) => c.id === id)!

  it('has 12 with unique, stable ids, 4 per tier', () => {
    expect(lengthChallenges.map((c) => c.id)).toEqual([
      'ms-5cm', 'ms-12cm', 'ms-30mm', 'ms-9cm',
      'ms-45mm', 'ms-7cm5mm', 'ms-0.1m', 'ms-times-4',
      'ms-0.15m', 'ms-between', 'ms-0.25m', 'ms-half',
    ])
    for (const t of ['easy', 'medium', 'hard']) expect(lengthChallenges.filter((c) => c.tier === t)).toHaveLength(4)
  })

  it('every target fits on the ruler and none is solved at the start', () => {
    for (const c of lengthChallenges) {
      const r = c.rule
      const lo = r.type === 'mm' ? r.value : r.min
      const hi = r.type === 'mm' ? r.value : r.max
      expect(lo).toBeGreaterThan(0)
      expect(hi).toBeLessThanOrEqual(MAX_MM)
      expect(isLengthSolved(c, view(START_MM)), c.id).toBe(false)
    }
  })

  it('checks exact lengths in other units', () => {
    expect(isLengthSolved(get('ms-0.1m'), view(100))).toBe(true)
    expect(isLengthSolved(get('ms-0.1m'), view(10))).toBe(false)
    expect(isLengthSolved(get('ms-30mm'), view(30))).toBe(true)
    expect(isLengthSolved(get('ms-7cm5mm'), view(75))).toBe(true)
    expect(isLengthSolved(get('ms-times-4'), view(6 * 10 * 4))).toBe(true)
    expect(isLengthSolved(get('ms-half'), view(38 * 10 / 2))).toBe(true)
  })

  it('a range excludes both whole centimetres', () => {
    const c = get('ms-between')
    expect([180, 181, 185, 189, 190].map((mm) => isLengthSolved(c, view(mm)))).toEqual([false, true, true, true, false])
  })
})

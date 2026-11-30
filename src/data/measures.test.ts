import { describe, expect, it } from 'vitest'
import {
  MAX_CAPACITY,
  MAX_MASS,
  START,
  STEPS,
  bigSmallText,
  canStep,
  clampValue,
  isMeasureSolved,
  litresText,
  kgText,
  measureChallenges,
  readingText,
  time12,
  time24,
  timeWords,
  type MeasureMode,
} from './measures'

describe('mass, capacity and time words', () => {
  it('writes mass and capacity in two units', () => {
    expect(bigSmallText(2350, 'kg', 'g')).toBe('2 kg 350 g')
    expect(bigSmallText(1000, 'L', 'mL')).toBe('1 L')
    expect(bigSmallText(350, 'kg', 'g')).toBe('350 g')
    expect(kgText(1500)).toBe('1.5 kg')
    expect(litresText(1250)).toBe('1.25 L')
    expect(readingText('time', 940)).toBe('3:40 pm')
  })

  it('writes the time in 12-hour and 24-hour clocks', () => {
    expect(time12(0)).toBe('12:00 am')
    expect(time12(720)).toBe('12:00 pm')
    expect(time12(940)).toBe('3:40 pm')
    expect(time12(65)).toBe('1:05 am')
    expect(time24(940)).toBe('15:40')
    expect(time24(5)).toBe('00:05')
  })

  it('says the time in words', () => {
    const w = (h: number, m: number) => timeWords(h * 60 + m)
    expect(w(3, 0)).toBe('three o’clock')
    expect(w(12, 0)).toBe('twelve o’clock')
    expect(w(7, 30)).toBe('half past seven')
    expect(w(4, 15)).toBe('quarter past four')
    expect(w(4, 45)).toBe('quarter to five')
    expect(w(5, 50)).toBe('ten to six')
    expect(w(2, 5)).toBe('five past two')
    expect(w(2, 25)).toBe('twenty-five past two')
    expect(w(11, 55)).toBe('five to twelve')
    expect(w(3, 22)).toBe('22 minutes past 3')
    expect(w(3, 38)).toBe('22 minutes to 4')
    expect(w(11, 41)).toBe('19 minutes to 12')
  })
})

describe('instruments', () => {
  it('stay on their scales, and the clock wraps the day', () => {
    expect(clampValue('mass', -50)).toBe(0)
    expect(clampValue('mass', 99999)).toBe(MAX_MASS)
    expect(clampValue('capacity', 99999)).toBe(MAX_CAPACITY)
    expect(clampValue('time', 1440 + 5)).toBe(5)
    expect(clampValue('time', -10)).toBe(1430)
  })

  it('knows which steps are allowed', () => {
    expect(canStep('mass', 0, -50)).toBe(false)
    expect(canStep('mass', 4980, 50)).toBe(false)
    expect(canStep('mass', 4950, 50)).toBe(true)
    expect(canStep('capacity', 1900, 100)).toBe(true)
    expect(canStep('capacity', 1950, 100)).toBe(false)
    expect(canStep('time', 0, -1)).toBe(true)
  })

  it('every step size is whole and the mass and capacity steps match', () => {
    for (const mode of Object.keys(STEPS) as MeasureMode[]) for (const s of STEPS[mode]) expect(Number.isInteger(s.by)).toBe(true)
    expect(STEPS.mass.map((s) => s.by)).toEqual(STEPS.capacity.map((s) => s.by))
  })
})

describe('measure challenges', () => {
  const get = (id: string) => measureChallenges.find((c) => c.id === id)!
  const view = (v: number) => ({ valueFor: () => v })

  it('has 12 with stable unique ids, 4 per tier', () => {
    expect(measureChallenges.map((c) => c.id)).toEqual([
      'mc-1kg', 'mc-1l', 'mc-3oclock', 'mc-half-7',
      'mc-1.5kg', 'mc-750ml', 'mc-quarter-4', 'mc-ten-to-6',
      'mc-2350g', 'mc-1.25l', 'mc-1540', 'mc-film',
    ])
    for (const t of ['easy', 'medium', 'hard']) expect(measureChallenges.filter((c) => c.tier === t)).toHaveLength(4)
  })

  it('none is solved at its own instrument’s start, and every target is reachable', () => {
    for (const c of measureChallenges) {
      const mode = c.rule.type
      expect(isMeasureSolved(c, view(START[mode])), c.id).toBe(false)
      expect(clampValue(mode, c.rule.value), c.id).toBe(c.rule.value)
    }
  })

  it('every mass and capacity target can be built from the step sizes', () => {
    for (const c of measureChallenges.filter((x) => x.rule.type !== 'time')) expect(c.rule.value % 50, c.id).toBe(0)
  })

  it('"o’clock" style clock challenges accept am or pm; 24-hour ones do not', () => {
    expect(isMeasureSolved(get('mc-3oclock'), view(180))).toBe(true)
    expect(isMeasureSolved(get('mc-3oclock'), view(900))).toBe(true)
    expect(isMeasureSolved(get('mc-3oclock'), view(190))).toBe(false)
    expect(isMeasureSolved(get('mc-1540'), view(940))).toBe(true)
    expect(isMeasureSolved(get('mc-1540'), view(940 - 720))).toBe(false)
  })

  it('the film ends at 4:05 pm', () => {
    const start = 14 * 60 + 45
    expect(start + 80).toBe(get('mc-film').rule.value)
  })
})

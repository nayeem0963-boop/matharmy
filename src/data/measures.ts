import type { Tier } from './challenges'

/**
 * Mass, Capacity and Time: three little instruments (a kitchen scale, a measuring
 * jug and a clock) that each hold one whole number: grams, millilitres, or
 * minutes since midnight. Pure maths; the scene and panel only draw and call this.
 */

export type MeasureMode = 'mass' | 'capacity' | 'time'

export const MODE_LABELS: Record<MeasureMode, string> = { mass: 'Mass', capacity: 'Capacity', time: 'Time' }

export const MAX_MASS = 5000
export const MAX_CAPACITY = 2000
export const MINUTES_PER_DAY = 1440

/** Where each instrument starts. The clock starts at 12:00 noon. */
export const START: Record<MeasureMode, number> = { mass: 0, capacity: 0, time: 720 }

/** Keep a reading on its instrument (the clock wraps around the day). */
export function clampValue(mode: MeasureMode, v: number): number {
  if (mode === 'time') return ((Math.round(v) % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY
  return Math.min(mode === 'mass' ? MAX_MASS : MAX_CAPACITY, Math.max(0, Math.round(v)))
}

export interface Step {
  label: string
  by: number
}

const weightSteps = (big: string, bigBy: number, small: string): Step[] => [
  { label: `−1 ${big}`, by: -bigBy },
  { label: `+1 ${big}`, by: bigBy },
  { label: `−500 ${small}`, by: -500 },
  { label: `+500 ${small}`, by: 500 },
  { label: `−100 ${small}`, by: -100 },
  { label: `+100 ${small}`, by: 100 },
  { label: `−50 ${small}`, by: -50 },
  { label: `+50 ${small}`, by: 50 },
]

export const STEPS: Record<MeasureMode, Step[]> = {
  mass: weightSteps('kg', 1000, 'g'),
  capacity: weightSteps('L', 1000, 'mL'),
  time: [
    { label: '−1 hour', by: -60 },
    { label: '+1 hour', by: 60 },
    { label: '−5 min', by: -5 },
    { label: '+5 min', by: 5 },
    { label: '−1 min', by: -1 },
    { label: '+1 min', by: 1 },
  ],
}

/** Can this step be taken without going off the scale? (The clock never stops.) */
export function canStep(mode: MeasureMode, v: number, by: number): boolean {
  return mode === 'time' || clampValue(mode, v + by) === v + by
}

/* ---------- Words ---------- */

function trim(n: number, places: number): string {
  return String(Number(n.toFixed(places)))
}

export const gramsText = (g: number) => `${g} g`
export const kgText = (g: number) => `${trim(g / 1000, 3)} kg`
export const mlText = (ml: number) => `${ml} mL`
export const litresText = (ml: number) => `${trim(ml / 1000, 3)} L`

/** "2 kg 350 g", "1 kg", "350 g"; litres likewise. */
export function bigSmallText(v: number, big: 'kg' | 'L', small: 'g' | 'mL'): string {
  const whole = Math.floor(v / 1000)
  const rest = v % 1000
  if (whole === 0) return `${rest} ${small}`
  return rest === 0 ? `${whole} ${big}` : `${whole} ${big} ${rest} ${small}`
}

/** "3:40 pm" */
export function time12(m: number): string {
  const h24 = Math.floor(m / 60)
  const min = m % 60
  const h = h24 % 12 === 0 ? 12 : h24 % 12
  return `${h}:${String(min).padStart(2, '0')} ${h24 < 12 ? 'am' : 'pm'}`
}

/** "15:40" */
export function time24(m: number): string {
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}

const HOUR_WORDS = ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven']
const FIVES: Record<number, string> = { 5: 'five', 10: 'ten', 15: 'quarter', 20: 'twenty', 25: 'twenty-five' }

/** How you would say the time: "quarter past four", "ten to six", "22 minutes past 3". */
export function timeWords(m: number): string {
  const h = Math.floor(m / 60) % 12
  const min = m % 60
  const word = (hh: number) => HOUR_WORDS[((hh % 12) + 12) % 12]
  if (min === 0) return `${word(h)} o’clock`
  if (min === 30) return `half past ${word(h)}`
  if (min < 30) {
    return min % 5 === 0 ? `${FIVES[min]} past ${word(h)}` : `${min} minutes past ${h === 0 ? 12 : h}`
  }
  const to = 60 - min
  return to % 5 === 0 ? `${FIVES[to]} to ${word(h + 1)}` : `${to} minutes to ${(h + 1) % 12 === 0 ? 12 : (h + 1) % 12}`
}

/** The reading in words, per instrument, for the overlay and screen readers. */
export function readingText(mode: MeasureMode, v: number): string {
  if (mode === 'mass') return bigSmallText(v, 'kg', 'g')
  if (mode === 'capacity') return bigSmallText(v, 'L', 'mL')
  return time12(v)
}

/* ---------- Challenges ---------- */

export type MeasureRule = {
  type: MeasureMode
  /** Grams, millilitres, or minutes since midnight. */
  value: number
  /** Clock only: am and pm both count (for "3 o'clock", "quarter past 4"). */
  anyHalfDay?: boolean
}

export interface MeasureChallenge {
  id: string
  tier: Tier
  rule: MeasureRule
  prompt: string
  hint: string
}

export const modeOfChallenge = (c: MeasureChallenge): MeasureMode => c.rule.type

export function isMeasureSolved(c: MeasureChallenge, view: { valueFor: (id: string) => number }): boolean {
  const v = view.valueFor(c.id)
  const { value, anyHalfDay } = c.rule
  return anyHalfDay ? v % 720 === value % 720 : v === value
}

const at = (h: number, m = 0) => h * 60 + m

export const measureChallenges: MeasureChallenge[] = [
  { id: 'mc-1kg', tier: 'easy', rule: { type: 'mass', value: 1000 }, prompt: 'Put 1 kg on the scale.', hint: '1 kg is 1000 g.' },
  { id: 'mc-1l', tier: 'easy', rule: { type: 'capacity', value: 1000 }, prompt: 'Fill the jug to 1 litre.', hint: '1 litre is 1000 mL.' },
  { id: 'mc-3oclock', tier: 'easy', rule: { type: 'time', value: at(3), anyHalfDay: true }, prompt: 'Set the clock to 3 o’clock.', hint: 'The minute hand points straight up, the hour hand at the 3.' },
  { id: 'mc-half-7', tier: 'easy', rule: { type: 'time', value: at(7, 30), anyHalfDay: true }, prompt: 'Set the clock to half past 7.', hint: 'Half past means 30 minutes past the hour.' },

  { id: 'mc-1.5kg', tier: 'medium', rule: { type: 'mass', value: 1500 }, prompt: 'Put 1.5 kg on the scale.', hint: '1.5 kg is 1 kg and half a kilogram: 1500 g.' },
  { id: 'mc-750ml', tier: 'medium', rule: { type: 'capacity', value: 750 }, prompt: 'Fill the jug to 750 mL.', hint: '750 is 500 + 100 + 100 + 50.' },
  { id: 'mc-quarter-4', tier: 'medium', rule: { type: 'time', value: at(4, 15), anyHalfDay: true }, prompt: 'Set the clock to quarter past 4.', hint: 'A quarter of an hour is 15 minutes.' },
  { id: 'mc-ten-to-6', tier: 'medium', rule: { type: 'time', value: at(5, 50), anyHalfDay: true }, prompt: 'Set the clock to ten to 6.', hint: '10 minutes before 6 o’clock is 5:50.' },

  { id: 'mc-2350g', tier: 'hard', rule: { type: 'mass', value: 2350 }, prompt: 'Put 2 kg 350 g on the scale.', hint: '2 kg is 2000 g, then 350 g more.' },
  { id: 'mc-1.25l', tier: 'hard', rule: { type: 'capacity', value: 1250 }, prompt: 'Fill the jug to 1.25 litres.', hint: '0.25 of a litre is 250 mL.' },
  { id: 'mc-1540', tier: 'hard', rule: { type: 'time', value: at(15, 40) }, prompt: 'Set the clock to 15:40 (24-hour time).', hint: 'Take 12 off 15 to get the afternoon hour: 3:40 pm.' },
  { id: 'mc-film', tier: 'hard', rule: { type: 'time', value: at(16, 5) }, prompt: 'A film starts at 2:45 pm and lasts 1 hour 20 minutes. Set the clock to when it ends.', hint: '2:45 + 1 hour is 3:45; 20 more minutes is 4:05.' },
]

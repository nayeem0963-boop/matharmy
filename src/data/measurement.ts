import type { Tier } from './challenges'

/**
 * Length and Units: a bar next to a 30 cm ruler. The length is kept in whole
 * millimetres, so every unit (mm, cm, m) is exact and challenges compare integers.
 */

export const MAX_MM = 300
export const START_MM = 20

export function clampMm(mm: number): number {
  return Math.min(MAX_MM, Math.max(0, Math.round(mm)))
}

/** Remove trailing zeros: 4.50 -> "4.5". */
function trim(n: number, places: number): string {
  return String(Number(n.toFixed(places)))
}

export const mmText = (mm: number) => `${mm} mm`
export const cmText = (mm: number) => `${trim(mm / 10, 1)} cm`
export const mText = (mm: number) => `${trim(mm / 1000, 3)} m`

/** "4 cm 5 mm", "7 cm", "5 mm". */
export function cmMmText(mm: number): string {
  const cm = Math.floor(mm / 10)
  const rest = mm % 10
  if (cm === 0) return `${rest} mm`
  return rest === 0 ? `${cm} cm` : `${cm} cm ${rest} mm`
}

/* ---------- Challenges ---------- */

export type LengthRule =
  /** Exactly this many millimetres. */
  | { type: 'mm'; value: number }
  /** Strictly between (min and max are the first and last accepted values). */
  | { type: 'range'; min: number; max: number }

export interface LengthChallenge {
  id: string
  tier: Tier
  rule: LengthRule
  prompt: string
  hint: string
}

export function isLengthSolved(c: LengthChallenge, view: { lengthFor: (id: string) => number }): boolean {
  const mm = view.lengthFor(c.id)
  const r = c.rule
  return r.type === 'mm' ? mm === r.value : mm >= r.min && mm <= r.max
}

export const lengthChallenges: LengthChallenge[] = [
  { id: 'ms-5cm', tier: 'easy', rule: { type: 'mm', value: 50 }, prompt: 'Make the bar 5 cm long.', hint: 'Line its end up with the 5 on the ruler.' },
  { id: 'ms-12cm', tier: 'easy', rule: { type: 'mm', value: 120 }, prompt: 'Make the bar 12 cm long.', hint: 'The big numbers are centimetres.' },
  { id: 'ms-30mm', tier: 'easy', rule: { type: 'mm', value: 30 }, prompt: 'Make the bar 30 mm long.', hint: '10 mm make 1 cm, so 30 mm is 3 cm.' },
  { id: 'ms-9cm', tier: 'easy', rule: { type: 'mm', value: 90 }, prompt: 'Make the bar 9 cm long.', hint: 'Count 9 big marks along the ruler.' },

  { id: 'ms-45mm', tier: 'medium', rule: { type: 'mm', value: 45 }, prompt: 'Make the bar 45 mm long.', hint: '45 mm is 4 cm and 5 mm, half way between the 4 and the 5.' },
  { id: 'ms-7cm5mm', tier: 'medium', rule: { type: 'mm', value: 75 }, prompt: 'Make the bar 7 cm 5 mm long.', hint: '7 cm is 70 mm, and 5 mm more is 75 mm.' },
  { id: 'ms-0.1m', tier: 'medium', rule: { type: 'mm', value: 100 }, prompt: 'Make the bar 0.1 m long.', hint: '1 m is 100 cm, so 0.1 m is 10 cm.' },
  { id: 'ms-times-4', tier: 'medium', rule: { type: 'mm', value: 240 }, prompt: 'A strip is 6 cm long. Make a bar 4 times as long.', hint: '4 times 6 cm is 24 cm.' },

  { id: 'ms-0.15m', tier: 'hard', rule: { type: 'mm', value: 150 }, prompt: 'Make the bar 0.15 m long.', hint: '0.15 m is 15 cm.' },
  { id: 'ms-between', tier: 'hard', rule: { type: 'range', min: 181, max: 189 }, prompt: 'Make the bar longer than 18 cm but shorter than 19 cm.', hint: 'Stop somewhere between the 18 and the 19, on a millimetre mark.' },
  { id: 'ms-0.25m', tier: 'hard', rule: { type: 'mm', value: 250 }, prompt: 'Make the bar 0.25 m long.', hint: '0.25 m is 25 cm, which is 250 mm.' },
  { id: 'ms-half', tier: 'hard', rule: { type: 'mm', value: 190 }, prompt: 'Make the bar half as long as 38 cm.', hint: 'Half of 38 is 19, so 19 cm.' },
]

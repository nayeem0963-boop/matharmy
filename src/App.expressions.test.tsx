/** Symmetry through the real App (scenes mocked). */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { PROGRESS_STORAGE_KEY, defaultProgress, type ProgressState } from './utils/progressStore'

vi.mock('./components/canvas/MathCanvas', () => ({
  default: ({ children, label }: { children?: unknown; label?: string }) => (
    <div data-testid="canvas" role="group" aria-label={label}>
      {children as never}
    </div>
  ),
}))
for (const scene of ['FractionBlocksScene', 'GeometryExplorerScene', 'PlaceValueScene', 'ArrayScene', 'DivisionScene', 'PatternScene', 'AreaScene', 'DecimalScene', 'DataScene', 'AngleScene', 'PlaneScene', 'NumberLineScene', 'SpinnerScene', 'ExpressionScene', 'CaptainHexaCubieScene']) {
  vi.doMock(`./components/scenes/${scene}`, () => ({ default: () => null }))
}

const { default: App } = await import('./App')

const saved = (): ProgressState => JSON.parse(window.localStorage.getItem(PROGRESS_STORAGE_KEY)!)
const card = () => document.querySelector('.challenge') as HTMLElement
const btn = (name: string | RegExp) => screen.getByRole('button', { name }) as HTMLButtonElement
const click = (name: string | RegExp) => userEvent.click(btn(name))
const times = async (n: number, name: string) => {
  for (let i = 0; i < n; i++) await click(name)
}
const challengeOn = () => userEvent.click(screen.getByRole('switch', { name: 'Challenge mode' }))
const overlay = () => screen.getByLabelText('The expression and its value')

const open = async () => {
  window.location.hash = '#/expressions'
  render(<App />)
  await screen.findByRole('heading', { level: 1, name: 'Variables and Expressions' })
  await screen.findByLabelText('The expression and its value')
}

describe('Variables and Expressions', () => {
  it('starts with 3n + 2 at n = 4, which comes to 14', async () => {
    await open()
    const t = overlay().textContent
    expect(t).toContain('3n + 2')
    expect(t).toContain('when n = 4')
    expect(t).toContain('3 × 4 + 2 = 14')
  })

  it('changing n changes the total but not the expression', async () => {
    await open()
    await click('Bigger n')
    expect(overlay().textContent).toContain('3n + 2')
    expect(overlay().textContent).toContain('3 × 5 + 2 = 17')
    await times(5, 'Smaller n')
    expect(overlay().textContent).toContain('when n = 0')
    expect(btn('Smaller n').disabled).toBe(true)
  })

  it('changes the group size and loose cubes, and starts again', async () => {
    await open()
    await click('Bigger group size')
    await times(2, 'Smaller loose cubes')
    expect(overlay().textContent).toContain('4n')
    await click('Start again')
    expect(overlay().textContent).toContain('3n + 2')
  })

  it('describes the picture for screen readers', async () => {
    await open()
    expect(screen.getByRole('group', { name: /4 groups of 3 cubes and 2 loose cubes.*3n \+ 2.*comes to 14/ })).toBeTruthy()
  })

  it('solves the first challenge by finding n, with the expression locked', async () => {
    await open()
    await challengeOn()
    expect(card().textContent).toContain('n + 3 should equal 9')
    expect(btn('Bigger group size').disabled).toBe(true)
    expect(btn('Smaller loose cubes').disabled).toBe(true)
    await times(5, 'Bigger n')
    expect(card().classList.contains('challenge--solved')).toBe(false)
    await click('Bigger n')
    expect(card().classList.contains('challenge--solved')).toBe(true)
    expect(saved().modules.expressions.solved).toEqual(['ve-n+3'])
    expect(saved().xp).toBe(10)
  })

  it('a build challenge accepts any expression that fits', async () => {
    const p = defaultProgress()
    p.modules.expressions = { solved: ['ve-fits-a', 've-fits-b', 've-is-6n+7'], tier: 'hard', streak: 0, bestStreak: 0 }
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(p))
    await open()
    await challengeOn()
    expect(card().textContent).toContain('equals 14 when n is 4')
    // start: n + 0 (a=1, b=0). 2n + 6 gives 14 at n = 4.
    await click('Bigger group size')
    await times(6, 'Bigger loose cubes')
    expect(card().classList.contains('challenge--solved')).toBe(true)
    expect(saved().modules.expressions.solved).toContain('ve-at-4')
  })
})


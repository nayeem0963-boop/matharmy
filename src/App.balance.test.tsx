/** Algebraic Balance through the real App (scenes mocked). */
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
for (const scene of ['FractionBlocksScene', 'GeometryExplorerScene', 'PlaceValueScene', 'ArrayScene', 'DivisionScene', 'PatternScene', 'AreaScene', 'DecimalScene', 'DataScene', 'AngleScene', 'PlaneScene', 'NumberLineScene', 'SpinnerScene', 'BalanceScene', 'CaptainHexaCubieScene']) {
  vi.doMock(`./components/scenes/${scene}`, () => ({ default: () => null }))
}

const { default: App } = await import('./App')

const saved = (): ProgressState => JSON.parse(window.localStorage.getItem(PROGRESS_STORAGE_KEY)!)
const card = () => document.querySelector('.challenge') as HTMLElement
const btn = (name: string | RegExp) => screen.getByRole('button', { name }) as HTMLButtonElement
const click = (name: string | RegExp) => userEvent.click(btn(name))
const challengeOn = () => userEvent.click(screen.getByRole('switch', { name: 'Challenge mode' }))
const overlay = () => screen.getByLabelText('The balance as an equation')

const open = async () => {
  window.location.hash = '#/balance'
  render(<App />)
  await screen.findByRole('heading', { level: 1, name: 'Algebraic Balance' })
  await screen.findByLabelText('The balance as an equation')
}

describe('Algebraic Balance', () => {
  it('starts with 2x + 3 = 11 and x still hiding', async () => {
    await open()
    expect(overlay().textContent).toContain('2x + 3 = 11')
    expect(overlay().textContent).toContain('x is still hiding')
    expect(overlay().textContent).toContain('0 moves')
  })

  it('does the same to both sides and counts moves, undo and start again', async () => {
    await open()
    await click('Take away 1 from both sides')
    expect(overlay().textContent).toContain('2x + 2 = 10')
    expect(overlay().textContent).toContain('1 move')
    await click('Undo')
    expect(overlay().textContent).toContain('2x + 3 = 11')
    await click('Take away 1 from both sides')
    await click('Start again')
    expect(overlay().textContent).toContain('2x + 3 = 11')
  })

  it('greys out moves that are not allowed', async () => {
    await open()
    expect(btn('Take away 1 x from both sides').disabled).toBe(true)
    expect(btn('Divide both sides by 1').disabled).toBe(true)
    await click('Bigger amount')
    expect(btn('Divide both sides by 2').disabled).toBe(true)
    expect(btn('Take away 2 from both sides').disabled).toBe(false)
  })

  it('solves 2x + 3 = 11 to x = 4 in two moves', async () => {
    await open()
    await click('Bigger amount')
    await click('Bigger amount')
    await click('Take away 3 from both sides')
    await click('Smaller amount')
    await click('Divide both sides by 2')
    expect(overlay().textContent).toContain('x = 4. Solved!')
    expect(overlay().textContent).toContain('2 moves')
  })

  it('describes the scale for screen readers', async () => {
    await open()
    expect(screen.getByRole('group', { name: /level balance scale showing 2x \+ 3 = 11/ })).toBeTruthy()
  })

  it('solves the first challenge and saves the XP', async () => {
    await open()
    await challengeOn()
    expect(card().textContent).toContain('x + 4 = 9')
    for (let i = 0; i < 3; i++) await click('Bigger amount')
    await click('Take away 4 from both sides')
    expect(card().classList.contains('challenge--solved')).toBe(true)
    expect(saved().modules.balance.solved).toEqual(['ba-add-4'])
    expect(saved().xp).toBe(10)
  })

  it('a move limit is enforced: the fast challenge fails when done slowly', async () => {
    const p = defaultProgress()
    p.modules.balance = { solved: ['ba-two-a', 'ba-two-b', 'ba-two-c'], tier: 'medium', streak: 0, bestStreak: 0 }
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(p))
    await open()
    await challengeOn()
    expect(card().textContent).toContain('in only 2 moves')
    // 5x + 4 = 29: take 1 four times (4 moves) and divide by 5 is too slow
    for (let i = 0; i < 4; i++) await click('Take away 1 from both sides')
    for (let i = 0; i < 4; i++) await click('Bigger amount')
    await click('Divide both sides by 5')
    expect(overlay().textContent).toContain('x = 5')
    expect(card().classList.contains('challenge--solved')).toBe(false)
    await click('Start again')
    await click('Smaller amount')
    await click('Take away 4 from both sides')
    await click('Bigger amount')
    await click('Divide both sides by 5')
    expect(card().classList.contains('challenge--solved')).toBe(true)
    expect(saved().modules.balance.solved).toContain('ba-two-fast')
  })
})


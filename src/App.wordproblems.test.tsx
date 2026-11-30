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
for (const scene of ['FractionBlocksScene', 'GeometryExplorerScene', 'PlaceValueScene', 'ArrayScene', 'DivisionScene', 'PatternScene', 'AreaScene', 'DecimalScene', 'DataScene', 'AngleScene', 'PlaneScene', 'NumberLineScene', 'SpinnerScene', 'StoryScene', 'CaptainHexaCubieScene']) {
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
const overlay = () => screen.getByLabelText('The equation for the story').textContent!

const open = async () => {
  window.location.hash = '#/word-problems'
  render(<App />)
  await screen.findByRole('heading', { level: 1, name: 'Word Problems' })
  await screen.findByLabelText('The equation for the story')
}

describe('Word Problems', () => {
  it('starts with the first story and an empty equation', async () => {
    await open()
    expect(document.querySelector('.story-card')!.textContent).toContain('Mia has 8 apples')
    expect(overlay()).toContain('? ? ? = ?')
    expect(overlay()).toContain('Build the equation')
  })

  it('builds the equation from the numbers, operation and answer', async () => {
    await open()
    await click('Use 8')
    await click('Use 5')
    await click('add')
    expect(overlay()).toContain('8 + 5 = 0')
    await times(3, '+1')
    await click('+10')
    expect(overlay()).toContain('8 + 5 = 13')
    expect(overlay()).toContain('Correct!')
  })

  it('deselects a number, and a wrong operation is not right', async () => {
    await open()
    await click('Use 8')
    await click('Use 5')
    await click('Use 8')
    expect(overlay()).toContain('? ? 5 = ?')
    await click('Use 8')
    await click('multiply')
    expect(overlay()).toContain('Does that match the story?')
  })

  it('says when the numbers and operation are right but the answer is not', async () => {
    await open()
    await click('Use 8')
    await click('Use 5')
    await click('add')
    await click('+10')
    expect(overlay()).toContain('Right numbers and operation')
    expect(overlay()).not.toContain('Correct!')
  })

  it('moves between stories, each with its own work', async () => {
    await open()
    await click('Use 8')
    await click('Next story')
    expect(document.querySelector('.story-card')!.textContent).toContain('12 birds')
    expect(overlay()).toContain('? ? ? = ?')
    await click('Previous story')
    expect(overlay()).toContain('8 ? ?')
    expect(btn('Previous story').disabled).toBe(true)
  })

  it('describes the model for screen readers', async () => {
    await open()
    expect(screen.getByRole('group', { name: /bar model for the story.*Mia has 8 apples/ })).toBeTruthy()
  })

  it('solves the first challenge and saves the XP', async () => {
    await open()
    await challengeOn()
    expect(card().textContent).toContain('Mia has 8 apples')
    await click('Use 8')
    await click('Use 5')
    await click('add')
    await click('+10')
    await times(3, '+1')
    expect(card().classList.contains('challenge--solved')).toBe(true)
    expect(saved().modules['word-problems'].solved).toEqual(['wp-apples'])
    expect(saved().xp).toBe(10)
  })

  it('a hard story needs the unneeded number left out', async () => {
    const p = defaultProgress()
    p.modules['word-problems'] = {
      solved: ['wp-compare', 'wp-rope', 'wp-bus'],
      tier: 'hard',
      streak: 0,
      bestStreak: 0,
    }
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(p))
    await open()
    await challengeOn()
    expect(card().textContent).toContain('3 ovens')
    await click('Use 3')
    await click('Use 12')
    await click('multiply')
    await times(8, '+10')
    await times(4, '+1')
    expect(overlay()).toContain('3 × 12 = 84')
    expect(card().classList.contains('challenge--solved')).toBe(false)
    await click('Use 3')
    await click('Use 7')
    expect(card().classList.contains('challenge--solved')).toBe(true)
    expect(saved().modules['word-problems'].solved).toContain('wp-rolls')
  })
})


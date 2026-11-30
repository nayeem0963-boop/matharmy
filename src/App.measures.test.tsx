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
for (const scene of ['FractionBlocksScene', 'GeometryExplorerScene', 'PlaceValueScene', 'ArrayScene', 'DivisionScene', 'PatternScene', 'AreaScene', 'DecimalScene', 'DataScene', 'AngleScene', 'PlaneScene', 'NumberLineScene', 'SpinnerScene', 'MeasuresScene', 'CaptainHexaCubieScene']) {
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
const reading = () => document.querySelector('.formula-overlay')!.textContent!

const open = async () => {
  window.location.hash = '#/measures'
  render(<App />)
  await screen.findByRole('heading', { level: 1, name: 'Mass, Capacity and Time' })
  await screen.findByLabelText('Mass reading')
}

describe('Mass, Capacity and Time', () => {
  it('starts on the scale at 0 g', async () => {
    await open()
    expect(reading()).toContain('0 g')
    expect(btn('−1 kg').disabled).toBe(true)
  })

  it('adds weights and shows the mass in two units', async () => {
    await open()
    await click('+1 kg')
    await click('+500 g')
    await click('+50 g')
    expect(reading()).toContain('1 kg 550 g')
    expect(reading()).toContain('1550 g')
    expect(reading()).toContain('1.55 kg')
  })

  it('switches to the jug and the clock, each with its own reading', async () => {
    await open()
    await click('+1 kg')
    await click('Capacity')
    expect(reading()).toContain('0 mL')
    await click('+500 mL')
    expect(reading()).toContain('0.5 L')
    await click('Time')
    expect(reading()).toContain('12:00 pm')
    expect(reading()).toContain('12:00 (24-hour)')
    await click('+1 hour')
    await times(3, '+5 min')
    expect(reading()).toContain('1:15 pm')
    expect(reading()).toContain('13:15')
    expect(reading()).toContain('quarter past one')
    await click('Mass')
    expect(reading()).toContain('1 kg')
  })

  it('the clock wraps around midnight', async () => {
    await open()
    await click('Time')
    await times(12, '+1 hour')
    expect(reading()).toContain('12:00 am')
    await click('−1 min')
    expect(reading()).toContain('11:59 pm')
  })

  it('describes the instrument for screen readers', async () => {
    await open()
    expect(screen.getByRole('group', { name: /kitchen scale.*Mass: 0 g/ })).toBeTruthy()
  })

  it('solves the first challenge with 1 kg and saves the XP', async () => {
    await open()
    await challengeOn()
    expect(card().textContent).toContain('1 kg on the scale')
    await click('+1 kg')
    expect(card().classList.contains('challenge--solved')).toBe(true)
    expect(saved().modules.measures.solved).toEqual(['mc-1kg'])
    expect(saved().xp).toBe(10)
  })

  it('a clock challenge accepts am or pm for an o’clock time', async () => {
    const p = defaultProgress()
    p.modules.measures = { solved: ['mc-1kg', 'mc-1l'], tier: 'easy', streak: 0, bestStreak: 0 }
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(p))
    await open()
    await challengeOn()
    expect(card().textContent).toContain('3 o’clock')
    await times(3, '+1 hour') // 12:00 pm + 3 h = 3:00 pm
    expect(card().classList.contains('challenge--solved')).toBe(true)
    expect(saved().modules.measures.solved).toContain('mc-3oclock')
  })
})


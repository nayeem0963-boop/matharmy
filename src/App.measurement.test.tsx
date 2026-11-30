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
for (const scene of ['FractionBlocksScene', 'GeometryExplorerScene', 'PlaceValueScene', 'ArrayScene', 'DivisionScene', 'PatternScene', 'AreaScene', 'DecimalScene', 'DataScene', 'AngleScene', 'PlaneScene', 'NumberLineScene', 'SpinnerScene', 'MeasurementScene', 'CaptainHexaCubieScene']) {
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
const overlay = () => screen.getByLabelText('The length in different units')

const open = async () => {
  window.location.hash = '#/measurement'
  render(<App />)
  await screen.findByRole('heading', { level: 1, name: 'Length and Units' })
  await screen.findByLabelText('The length in different units')
}

describe('Length and Units', () => {
  it('starts at 2 cm and shows the length in every unit', async () => {
    await open()
    const t = overlay().textContent
    expect(t).toContain('2 cm')
    expect(t).toContain('20 mm')
    expect(t).toContain('0.02 m')
  })

  it('steps by centimetres and millimetres', async () => {
    await open()
    await times(2, '+1 cm')
    await click('+1 mm')
    expect(overlay().textContent).toContain('4 cm 1 mm')
    expect(overlay().textContent).toContain('41 mm')
    expect(overlay().textContent).toContain('4.1 cm')
    expect(overlay().textContent).toContain('0.041 m')
    await click('Start again')
    expect(overlay().textContent).toContain('20 mm')
  })

  it('stops at both ends of the ruler', async () => {
    await open()
    await times(2, '−1 cm')
    expect(btn('−1 cm').disabled).toBe(true)
    expect(btn('−1 mm').disabled).toBe(true)
    await times(6, '+5 cm')
    expect(btn('+1 mm').disabled).toBe(true)
    expect(overlay().textContent).toContain('0.3 m')
  })

  it('describes the ruler for screen readers', async () => {
    await open()
    expect(screen.getByRole('group', { name: /ruler with a bar 2 cm long: 20 mm, 2 cm, 0.02 m/ })).toBeTruthy()
  })

  it('solves the first challenge at 5 cm and saves the XP', async () => {
    await open()
    await challengeOn()
    expect(card().textContent).toContain('5 cm long')
    await times(3, '+1 cm')
    expect(card().classList.contains('challenge--solved')).toBe(true)
    expect(saved().modules.measurement.solved).toEqual(['ms-5cm'])
    expect(saved().xp).toBe(10)
  })

  it('a range challenge needs a millimetre mark between 18 and 19 cm', async () => {
    const p = defaultProgress()
    p.modules.measurement = {
      solved: ['ms-0.15m', 'ms-0.25m', 'ms-half'],
      tier: 'hard',
      streak: 0,
      bestStreak: 0,
    }
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(p))
    await open()
    await challengeOn()
    expect(card().textContent).toContain('longer than 18 cm but shorter than 19 cm')
    await times(3, '+5 cm')
    await click('+1 cm')
    expect(overlay().textContent).toContain('18 cm')
    expect(card().classList.contains('challenge--solved')).toBe(false)
    await click('+1 mm')
    expect(overlay().textContent).toContain('18 cm 1 mm')
    expect(card().classList.contains('challenge--solved')).toBe(true)
    expect(saved().modules.measurement.solved).toContain('ms-between')
  })
})


import './expressions.css'
import { MAX_A, MAX_B, MAX_N, type ExprChallenge, type ExprState } from '../../data/expressions'
import { playClick } from '../../utils/soundEffects'
import { ChallengeCard, type QuizStatus } from '../ui/ChallengeCard'
import { Toggle } from '../ui/Toggle'

interface ExpressionPanelProps {
  state: ExprState
  locked: boolean
  quizOn: boolean
  onChange: (s: ExprState) => void
  onReset: () => void
  onQuizChange: (on: boolean) => void
  challenge: ExprChallenge
  quiz: QuizStatus
}

interface RowProps {
  name: string
  label: string
  value: number
  max: number
  disabled?: boolean
  onSet: (v: number) => void
}

function Row({ name, label, value, max, disabled, onSet }: RowProps) {
  const go = (v: number) => () => {
    playClick()
    onSet(v)
  }
  return (
    <div className="expr-row" role="group" aria-label={label}>
      <span className="expr-row__name">{name}</span>
      <button type="button" aria-label={`Smaller ${label}`} disabled={disabled || value <= 0} onClick={go(value - 1)}>
        −
      </button>
      <strong>{value}</strong>
      <button type="button" aria-label={`Bigger ${label}`} disabled={disabled || value >= max} onClick={go(value + 1)}>
        +
      </button>
    </div>
  )
}

export function ExpressionPanel({ state, locked, quizOn, onChange, onReset, onQuizChange, challenge, quiz }: ExpressionPanelProps) {
  return (
    <div className="controls">
      <Row name="n (the variable)" label="n" value={state.n} max={MAX_N} onSet={(n) => onChange({ ...state, n })} />
      <Row name="Cubes in each group" label="group size" value={state.a} max={MAX_A} disabled={locked} onSet={(a) => onChange({ ...state, a })} />
      <Row name="Loose cubes" label="loose cubes" value={state.b} max={MAX_B} disabled={locked} onSet={(b) => onChange({ ...state, b })} />
      <button
        type="button"
        className="expr-reset"
        onClick={() => {
          playClick()
          onReset()
        }}
      >
        Start again
      </button>
      <p className="hint">
        {locked
          ? 'This expression is fixed. Change n to change the total.'
          : 'n groups of the same size, plus some loose cubes. n can be any number you choose.'}
      </p>

      <Toggle label="Challenge mode" checked={quizOn} onChange={onQuizChange} />
      {quizOn && <ChallengeCard prompt={challenge.prompt} hint={challenge.hint} quiz={quiz} />}
    </div>
  )
}

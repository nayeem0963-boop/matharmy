import './balance.css'
import {
  FREE_PUZZLES,
  MAX_AMOUNT,
  puzzleText,
  whyNot,
  type BalanceChallenge,
  type Eq,
  type Op,
  type PuzzleId,
} from '../../data/balance'
import { playClick } from '../../utils/soundEffects'
import { ChallengeCard, type QuizStatus } from '../ui/ChallengeCard'
import { Toggle } from '../ui/Toggle'

interface BalancePanelProps {
  eq: Eq
  puzzle: PuzzleId
  amount: number
  canUndo: boolean
  quizOn: boolean
  onPuzzle: (id: PuzzleId) => void
  onAmount: (n: number) => void
  onOp: (op: Op) => void
  onUndo: () => void
  onReset: () => void
  onQuizChange: (on: boolean) => void
  challenge: BalanceChallenge
  quiz: QuizStatus
}

export function BalancePanel({ eq, puzzle, amount, canUndo, quizOn, onPuzzle, onAmount, onOp, onUndo, onReset, onQuizChange, challenge, quiz }: BalancePanelProps) {
  const n = amount
  const ops: { op: Op; label: string }[] = [
    { op: { type: 'take-ones', n }, label: `Take away ${n} from both sides` },
    { op: { type: 'take-x', n }, label: `Take away ${n} x from both sides` },
    { op: { type: 'divide', n }, label: `Divide both sides by ${n}` },
    { op: { type: 'add-ones', n }, label: `Add ${n} to both sides` },
    { op: { type: 'add-x', n }, label: `Add ${n} x to both sides` },
  ]
  const go = (fn: () => void) => () => {
    playClick()
    fn()
  }
  return (
    <div className="controls">
      {!quizOn && (
        <div className="bal-puzzles" role="group" aria-label="Puzzle">
          {FREE_PUZZLES.map((id) => (
            <button key={id} type="button" aria-pressed={id === puzzle} onClick={go(() => onPuzzle(id))}>
              {puzzleText(id)}
            </button>
          ))}
        </div>
      )}

      <div className="bal-amount" role="group" aria-label="Amount">
        <button type="button" aria-label="Smaller amount" disabled={n <= 1} onClick={go(() => onAmount(n - 1))}>
          −
        </button>
        <strong aria-live="polite">{n}</strong>
        <button type="button" aria-label="Bigger amount" disabled={n >= MAX_AMOUNT} onClick={go(() => onAmount(n + 1))}>
          +
        </button>
        <span>amount</span>
      </div>

      <div className="bal-ops" role="group" aria-label="Moves">
        {ops.map(({ op, label }) => {
          const reason = whyNot(eq, op)
          return (
            <button key={op.type} type="button" disabled={reason !== null} title={reason ?? undefined} onClick={go(() => onOp(op))}>
              {label}
            </button>
          )
        })}
      </div>

      <div className="bal-actions">
        <button type="button" disabled={!canUndo} onClick={go(onUndo)}>
          Undo
        </button>
        <button type="button" onClick={go(onReset)}>
          Start again
        </button>
      </div>
      <p className="hint">Whatever you do to one side, do to the other. Get x on its own.</p>

      <Toggle label="Challenge mode" checked={quizOn} onChange={onQuizChange} />
      {quizOn && <ChallengeCard prompt={challenge.prompt} hint={challenge.hint} quiz={quiz} />}
    </div>
  )
}

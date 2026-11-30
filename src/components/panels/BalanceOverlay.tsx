import './place-value.css'
import './integers.css'
import './balance.css'
import { answerOf, eqText, isSolvedEq, type Eq } from '../../data/balance'

interface BalanceOverlayProps {
  eq: Eq
  moves: number
}

/** The equation the scale shows, and whether x is on its own yet. */
export function BalanceOverlay({ eq, moves }: BalanceOverlayProps) {
  const solved = isSolvedEq(eq)
  return (
    <aside className="formula-overlay" aria-live="polite" aria-label="The balance as an equation">
      <div className="formula-overlay__block">
        <span className="formula-overlay__label">Equation</span>
        <code className="formula-overlay__formula">{eqText(eq)}</code>
      </div>
      <div className="formula-overlay__block">
        {solved ? (
          <span className="bal-ok">x = {answerOf(eq)}. Solved!</span>
        ) : (
          <span className="int-note">x is still hiding</span>
        )}
        <span className="int-note">
          {moves} {moves === 1 ? 'move' : 'moves'}
        </span>
        <span className="int-note int-note--more">Do the same to both sides and the scale stays level.</span>
      </div>
    </aside>
  )
}

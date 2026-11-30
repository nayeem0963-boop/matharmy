import './place-value.css'
import './integers.css'
import './expressions.css'
import { exprText, valueOf, workingText, type ExprState } from '../../data/expressions'

/** The expression, and what it comes to for the chosen n. */
export function ExpressionOverlay({ state }: { state: ExprState }) {
  return (
    <aside className="formula-overlay" aria-live="polite" aria-label="The expression and its value">
      <div className="formula-overlay__block">
        <span className="formula-overlay__label">Expression</span>
        <code className="formula-overlay__formula">{exprText(state.a, state.b)}</code>
        <span className="int-note">when n = {state.n}</span>
      </div>
      <div className="formula-overlay__block">
        <span className="formula-overlay__label">Total</span>
        <code className="formula-overlay__formula">{valueOf(state)}</code>
        <span className="int-note">{workingText(state)}</span>
      </div>
    </aside>
  )
}

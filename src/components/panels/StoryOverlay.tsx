import './place-value.css'
import './integers.css'
import './symmetry.css'
import './wordProblems.css'
import { equationText, isSetupCorrect, isWorkCorrect, type WordProblem, type WorkState } from '../../data/wordProblems'

interface StoryOverlayProps {
  problem: WordProblem
  work: WorkState
}

/** The equation being built, and how close it is. */
export function StoryOverlay({ problem, work }: StoryOverlayProps) {
  const ready = work.x !== null && work.y !== null && work.op !== null
  const right = isWorkCorrect(problem, work)
  const setup = ready && isSetupCorrect(problem, work)
  return (
    <aside className="formula-overlay" aria-live="polite" aria-label="The equation for the story">
      <div className="formula-overlay__block">
        <span className="formula-overlay__label">Equation</span>
        <code className="formula-overlay__formula">{equationText(work)}</code>
      </div>
      <div className="formula-overlay__block">
        {right ? (
          <span className="sym-ok">Correct!</span>
        ) : setup ? (
          <span className="int-note">Right numbers and operation. Check the answer.</span>
        ) : (
          <span className="int-note">{ready ? 'Does that match the story?' : 'Build the equation for the story'}</span>
        )}
      </div>
    </aside>
  )
}

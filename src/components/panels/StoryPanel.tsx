import './wordProblems.css'
import { MAX_ANSWER, OPERATIONS, OPERATION_NAMES, type Operation, type WordProblem, type WorkState } from '../../data/wordProblems'
import { playClick } from '../../utils/soundEffects'
import { ChallengeCard, type QuizStatus } from '../ui/ChallengeCard'
import { Toggle } from '../ui/Toggle'

interface StoryPanelProps {
  problem: WordProblem
  index: number
  count: number
  work: WorkState
  quizOn: boolean
  onIndex: (i: number) => void
  onWork: (w: WorkState) => void
  onReset: () => void
  onQuizChange: (on: boolean) => void
  quiz: QuizStatus
}

export function StoryPanel({ problem, index, count, work, quizOn, onIndex, onWork, onReset, onQuizChange, quiz }: StoryPanelProps) {
  const go = (fn: () => void) => () => {
    playClick()
    fn()
  }
  const pick = (n: number) => {
    if (work.x === n) return onWork({ ...work, x: null })
    if (work.y === n) return onWork({ ...work, y: null })
    if (work.x === null) return onWork({ ...work, x: n })
    onWork({ ...work, y: n })
  }
  const setAnswer = (a: number) => onWork({ ...work, answer: Math.min(MAX_ANSWER, Math.max(0, a)) })
  return (
    <div className="controls">
      {!quizOn && (
        <>
          <p className="story-card">{problem.story}</p>
          <div className="story-nav">
            <button type="button" disabled={index <= 0} onClick={go(() => onIndex(index - 1))}>
              Previous story
            </button>
            <span>
              Story {index + 1} of {count}
            </span>
            <button type="button" disabled={index >= count - 1} onClick={go(() => onIndex(index + 1))}>
              Next story
            </button>
          </div>
        </>
      )}

      <div role="group" aria-label="Numbers in the story">
        <p className="hint">Pick the two numbers to use, first then second:</p>
        <div className="story-chips">
          {problem.numbers.map((n) => (
            <button key={n} type="button" aria-label={`Use ${n}`} aria-pressed={work.x === n || work.y === n} onClick={go(() => pick(n))}>
              {n}
            </button>
          ))}
        </div>
      </div>

      <div className="story-ops" role="group" aria-label="Operation">
        {OPERATIONS.map((op: Operation) => (
          <button key={op} type="button" aria-label={OPERATION_NAMES[op]} aria-pressed={work.op === op} onClick={go(() => onWork({ ...work, op: work.op === op ? null : op }))}>
            {op}
          </button>
        ))}
      </div>

      <div className="story-answer" role="group" aria-label="Answer">
        <span>Answer</span>
        <strong aria-live="polite">{work.answer}</strong>
      </div>
      <div className="story-steps" role="group" aria-label="Change the answer">
        {[-10, -1, 1, 10].map((d) => (
          <button key={d} type="button" disabled={d < 0 ? work.answer + d < 0 : work.answer + d > MAX_ANSWER} onClick={go(() => setAnswer(work.answer + d))}>
            {d > 0 ? `+${d}` : `−${-d}`}
          </button>
        ))}
      </div>

      <button type="button" className="story-reset" onClick={go(onReset)}>
        Start again
      </button>

      <Toggle label="Challenge mode" checked={quizOn} onChange={onQuizChange} />
      {quizOn && <ChallengeCard prompt={problem.story} hint={problem.hint} quiz={quiz} />}
    </div>
  )
}

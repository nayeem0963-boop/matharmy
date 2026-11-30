import './measurement.css'
import { MAX_MM, type LengthChallenge } from '../../data/measurement'
import { playClick } from '../../utils/soundEffects'
import { ChallengeCard, type QuizStatus } from '../ui/ChallengeCard'
import { Toggle } from '../ui/Toggle'

interface MeasurementPanelProps {
  mm: number
  quizOn: boolean
  onChange: (mm: number) => void
  onReset: () => void
  onQuizChange: (on: boolean) => void
  challenge: LengthChallenge
  quiz: QuizStatus
}

const STEPS: { label: string; by: number }[] = [
  { label: '−1 cm', by: -10 },
  { label: '+1 cm', by: 10 },
  { label: '−1 mm', by: -1 },
  { label: '+1 mm', by: 1 },
  { label: '−5 cm', by: -50 },
  { label: '+5 cm', by: 50 },
]

export function MeasurementPanel({ mm, quizOn, onChange, onReset, onQuizChange, challenge, quiz }: MeasurementPanelProps) {
  return (
    <div className="controls">
      <div className="measure-steps" role="group" aria-label="Change the length">
        {STEPS.map((s) => (
          <button
            key={s.label}
            type="button"
            disabled={s.by < 0 ? mm + s.by < 0 : mm + s.by > MAX_MM}
            onClick={() => {
              playClick()
              onChange(mm + s.by)
            }}
          >
            {s.label}
          </button>
        ))}
      </div>
      <div className="measure-actions">
        <button
          type="button"
          onClick={() => {
            playClick()
            onReset()
          }}
        >
          Start again
        </button>
      </div>
      <p className="hint">You can also click on the ruler to set the length. 10 mm make 1 cm, and 100 cm make 1 m.</p>

      <Toggle label="Challenge mode" checked={quizOn} onChange={onQuizChange} />
      {quizOn && <ChallengeCard prompt={challenge.prompt} hint={challenge.hint} quiz={quiz} />}
    </div>
  )
}

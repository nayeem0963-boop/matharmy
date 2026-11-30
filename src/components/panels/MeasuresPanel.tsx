import './measures.css'
import { MODE_LABELS, STEPS, canStep, type MeasureChallenge, type MeasureMode } from '../../data/measures'
import { playClick } from '../../utils/soundEffects'
import { ChallengeCard, type QuizStatus } from '../ui/ChallengeCard'
import { Toggle } from '../ui/Toggle'

interface MeasuresPanelProps {
  mode: MeasureMode
  value: number
  quizOn: boolean
  onMode: (mode: MeasureMode) => void
  onChange: (v: number) => void
  onReset: () => void
  onQuizChange: (on: boolean) => void
  challenge: MeasureChallenge
  quiz: QuizStatus
}

const HINTS: Record<MeasureMode, string> = {
  mass: '1 kg is 1000 g. Add weights to the pan and read the dial.',
  capacity: '1 litre is 1000 mL. Pour into the jug and read the water level.',
  time: 'The short hand shows the hour, the long red hand the minutes. 60 minutes make 1 hour.',
}

export function MeasuresPanel({ mode, value, quizOn, onMode, onChange, onReset, onQuizChange, challenge, quiz }: MeasuresPanelProps) {
  return (
    <div className="controls">
      {quizOn ? (
        <p className="hint" aria-live="polite">
          This challenge uses the {MODE_LABELS[mode].toLowerCase()} instrument.
        </p>
      ) : (
        <div className="shape-picker" role="group" aria-label="Instrument">
          {(Object.keys(MODE_LABELS) as MeasureMode[]).map((m) => (
            <button
              key={m}
              type="button"
              className="shape-picker__btn"
              aria-pressed={m === mode}
              onClick={() => {
                playClick()
                onMode(m)
              }}
            >
              {MODE_LABELS[m]}
            </button>
          ))}
        </div>
      )}

      <div className="measures-steps" role="group" aria-label="Change the reading">
        {STEPS[mode].map((s) => (
          <button
            key={s.label}
            type="button"
            disabled={!canStep(mode, value, s.by)}
            onClick={() => {
              playClick()
              onChange(value + s.by)
            }}
          >
            {s.label}
          </button>
        ))}
      </div>
      <button
        type="button"
        className="measures-reset"
        onClick={() => {
          playClick()
          onReset()
        }}
      >
        Start again
      </button>
      <p className="hint">{HINTS[mode]}</p>

      <Toggle label="Challenge mode" checked={quizOn} onChange={onQuizChange} />
      {quizOn && <ChallengeCard prompt={challenge.prompt} hint={challenge.hint} quiz={quiz} />}
    </div>
  )
}

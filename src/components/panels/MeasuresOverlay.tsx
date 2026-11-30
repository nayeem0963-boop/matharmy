import './place-value.css'
import './integers.css'
import './measures.css'
import {
  MODE_LABELS,
  gramsText,
  kgText,
  litresText,
  mlText,
  readingText,
  time24,
  timeWords,
  type MeasureMode,
} from '../../data/measures'

/** The reading in words, and in the other units (or other ways to say the time). */
export function MeasuresOverlay({ mode, value }: { mode: MeasureMode; value: number }) {
  return (
    <aside className="formula-overlay" aria-live="polite" aria-label={`${MODE_LABELS[mode]} reading`}>
      <div className="formula-overlay__block">
        <span className="formula-overlay__label">{MODE_LABELS[mode]}</span>
        <code className="formula-overlay__formula">{readingText(mode, value)}</code>
      </div>
      <div className="formula-overlay__block">
        {mode === 'mass' && (
          <>
            <span className="int-note">{gramsText(value)}</span>
            <span className="int-note">{kgText(value)}</span>
          </>
        )}
        {mode === 'capacity' && (
          <>
            <span className="int-note">{mlText(value)}</span>
            <span className="int-note">{litresText(value)}</span>
          </>
        )}
        {mode === 'time' && (
          <>
            <span className="int-note">{time24(value)} (24-hour)</span>
            <span className="int-note">{timeWords(value)}</span>
          </>
        )}
      </div>
    </aside>
  )
}

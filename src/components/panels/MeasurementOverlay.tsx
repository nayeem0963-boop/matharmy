import './place-value.css'
import './integers.css'
import './measurement.css'
import { cmMmText, cmText, mText, mmText } from '../../data/measurement'

/** The same length in centimetres and millimetres, millimetres, centimetres and metres. */
export function MeasurementOverlay({ mm }: { mm: number }) {
  return (
    <aside className="formula-overlay" aria-live="polite" aria-label="The length in different units">
      <div className="formula-overlay__block">
        <span className="formula-overlay__label">Length</span>
        <code className="formula-overlay__formula">{cmMmText(mm)}</code>
      </div>
      <div className="formula-overlay__block">
        <span className="int-note">{mmText(mm)}</span>
        <span className="int-note">{cmText(mm)}</span>
        <span className="int-note">{mText(mm)}</span>
      </div>
    </aside>
  )
}

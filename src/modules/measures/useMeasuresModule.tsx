import { useCallback, useState } from 'react'
import { MeasuresOverlay } from '../../components/panels/MeasuresOverlay'
import { MeasuresPanel } from '../../components/panels/MeasuresPanel'
import { getModule } from '../../data/mathModules'
import { measuresLabel } from '../../data/sceneLabels'
import { START, clampValue, measureChallenges, modeOfChallenge, type MeasureMode } from '../../data/measures'
import { measureSet } from '../../engine/challengeSets'
import { useModuleQuiz } from '../../hooks/useModuleQuiz'
import { playChime } from '../../utils/soundEffects'
import { MathCanvas, MeasuresScene } from '../shared'
import type { ModuleRuntime, ProgressApi } from '../types'

const modeOfKey = (key: string): MeasureMode =>
  key.startsWith('free:') ? (key.slice(5) as MeasureMode) : modeOfChallenge(measureChallenges.find((c) => c.id === key)!)

/** Mass, Capacity and Time. Every practice (an instrument in free play, or a challenge) keeps its own reading. */
export function useMeasuresModule(progress: ProgressApi): ModuleRuntime {
  const { color } = getModule('measures')
  const [freeMode, setFreeMode] = useState<MeasureMode>('mass')
  const [saved, setSaved] = useState<Record<string, number>>({})
  const [quizOn, setQuizOn] = useState(false)
  const [burst, setBurst] = useState(0)

  const valueFor = useCallback((key: string) => (key in saved ? saved[key] : START[modeOfKey(key)]), [saved])

  const celebrate = useCallback(() => {
    playChime()
    setBurst((n) => n + 1)
  }, [])
  const { challenge, quiz } = useModuleQuiz({
    module: 'measures',
    challenges: measureSet.challenges,
    enabled: quizOn,
    isSolved: (c) => measureSet.isSolved(c, { valueFor }),
    onCelebrate: celebrate,
    progress,
  })

  const mode: MeasureMode = quizOn ? modeOfChallenge(challenge) : freeMode
  const key = quizOn ? challenge.id : `free:${freeMode}`
  const value = valueFor(key)
  const set = (v: number) => setSaved((all) => ({ ...all, [key]: clampValue(mode, v) }))

  return {
    stars: quiz.score,
    total: measureSet.challenges.length,
    panel: (
      <MeasuresPanel
        mode={mode}
        value={value}
        quizOn={quizOn}
        onMode={setFreeMode}
        onChange={set}
        onReset={() => set(START[mode])}
        onQuizChange={setQuizOn}
        challenge={challenge}
        quiz={quiz}
      />
    ),
    stage: (
      <>
        <MathCanvas key="measures" resetKey="measures" cameraPosition={[0, 3, 12]} maxDistance={30} label={measuresLabel(mode, value)}>
          <MeasuresScene mode={mode} value={value} color={color} burstKey={burst} />
        </MathCanvas>
        <MeasuresOverlay mode={mode} value={value} />
      </>
    ),
  }
}

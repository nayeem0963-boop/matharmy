import { useCallback, useState } from 'react'
import { MeasurementOverlay } from '../../components/panels/MeasurementOverlay'
import { MeasurementPanel } from '../../components/panels/MeasurementPanel'
import { getModule } from '../../data/mathModules'
import { measurementLabel } from '../../data/sceneLabels'
import { START_MM, clampMm } from '../../data/measurement'
import { lengthSet } from '../../engine/challengeSets'
import { useModuleQuiz } from '../../hooks/useModuleQuiz'
import { playChime } from '../../utils/soundEffects'
import { MathCanvas, MeasurementScene } from '../shared'
import type { ModuleRuntime, ProgressApi } from '../types'

/** Length and Units. Free play and each challenge keep their own length, all starting short. */
export function useMeasurementModule(progress: ProgressApi): ModuleRuntime {
  const { color } = getModule('measurement')
  const [saved, setSaved] = useState<{ key: string; mm: number } | null>(null)
  const [quizOn, setQuizOn] = useState(false)
  const [burst, setBurst] = useState(0)

  const lengthFor = useCallback((key: string) => (saved && saved.key === key ? saved.mm : START_MM), [saved])

  const celebrate = useCallback(() => {
    playChime()
    setBurst((n) => n + 1)
  }, [])
  const { challenge, quiz } = useModuleQuiz({
    module: 'measurement',
    challenges: lengthSet.challenges,
    enabled: quizOn,
    isSolved: (c) => lengthSet.isSolved(c, { lengthFor }),
    onCelebrate: celebrate,
    progress,
  })

  const key = quizOn ? challenge.id : 'free'
  const mm = lengthFor(key)
  const set = (v: number) => setSaved({ key, mm: clampMm(v) })

  return {
    stars: quiz.score,
    total: lengthSet.challenges.length,
    panel: (
      <MeasurementPanel
        mm={mm}
        quizOn={quizOn}
        onChange={set}
        onReset={() => set(START_MM)}
        onQuizChange={setQuizOn}
        challenge={challenge}
        quiz={quiz}
      />
    ),
    stage: (
      <>
        <MathCanvas key="measurement" resetKey="measurement" cameraPosition={[0, 7, 9]} maxDistance={30} label={measurementLabel(mm)}>
          <MeasurementScene mm={mm} color={color} onSet={set} burstKey={burst} />
        </MathCanvas>
        <MeasurementOverlay mm={mm} />
      </>
    ),
  }
}

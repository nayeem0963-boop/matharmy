import { useCallback, useState } from 'react'
import { ExpressionOverlay } from '../../components/panels/ExpressionOverlay'
import { ExpressionPanel } from '../../components/panels/ExpressionPanel'
import { getModule } from '../../data/mathModules'
import { expressionLabel } from '../../data/sceneLabels'
import { clampState, exprChallenges, isLocked, startState, type ExprState } from '../../data/expressions'
import { exprSet } from '../../engine/challengeSets'
import { useModuleQuiz } from '../../hooks/useModuleQuiz'
import { playChime } from '../../utils/soundEffects'
import { ExpressionScene, MathCanvas } from '../shared'
import type { ModuleRuntime, ProgressApi } from '../types'

const startOf = (key: string): ExprState => startState(exprChallenges.find((c) => c.id === key) ?? null)

/** Variables and Expressions. Free play and each challenge keep their own a, b and n. */
export function useExpressionModule(progress: ProgressApi): ModuleRuntime {
  const { color } = getModule('expressions')
  const [saved, setSaved] = useState<{ key: string; state: ExprState } | null>(null)
  const [quizOn, setQuizOn] = useState(false)
  const [burst, setBurst] = useState(0)

  const stateFor = useCallback((key: string) => (saved && saved.key === key ? saved.state : startOf(key)), [saved])

  const celebrate = useCallback(() => {
    playChime()
    setBurst((n) => n + 1)
  }, [])
  const { challenge, quiz } = useModuleQuiz({
    module: 'expressions',
    challenges: exprSet.challenges,
    enabled: quizOn,
    isSolved: (c) => exprSet.isSolved(c, { stateFor }),
    onCelebrate: celebrate,
    progress,
  })

  const key = quizOn ? challenge.id : 'free'
  const state = stateFor(key)
  const locked = quizOn && isLocked(challenge)
  const set = (s: ExprState) => setSaved({ key, state: clampState(s) })

  return {
    stars: quiz.score,
    total: exprSet.challenges.length,
    panel: (
      <ExpressionPanel
        state={state}
        locked={locked}
        quizOn={quizOn}
        onChange={set}
        onReset={() => set(startOf(key))}
        onQuizChange={setQuizOn}
        challenge={challenge}
        quiz={quiz}
      />
    ),
    stage: (
      <>
        <MathCanvas key="expressions" resetKey="expressions" cameraPosition={[0, 2.5, 12]} maxDistance={30} label={expressionLabel(state)}>
          <ExpressionScene state={state} color={color} burstKey={burst} />
        </MathCanvas>
        <ExpressionOverlay state={state} />
      </>
    ),
  }
}

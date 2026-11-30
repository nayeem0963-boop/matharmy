import { useCallback, useState } from 'react'
import { StoryOverlay } from '../../components/panels/StoryOverlay'
import { StoryPanel } from '../../components/panels/StoryPanel'
import { getModule } from '../../data/mathModules'
import { storyLabel } from '../../data/sceneLabels'
import { EMPTY_WORK, wordProblems, type WorkState } from '../../data/wordProblems'
import { wordSet } from '../../engine/challengeSets'
import { useModuleQuiz } from '../../hooks/useModuleQuiz'
import { playChime } from '../../utils/soundEffects'
import { MathCanvas, StoryScene } from '../shared'
import type { ModuleRuntime, ProgressApi } from '../types'

/** Word Problems. Free play (browse any story) and every challenge keep their own work. */
export function useWordProblemsModule(progress: ProgressApi): ModuleRuntime {
  const { color } = getModule('word-problems')
  const [index, setIndex] = useState(0)
  const [saved, setSaved] = useState<Record<string, WorkState>>({})
  const [quizOn, setQuizOn] = useState(false)
  const [burst, setBurst] = useState(0)

  const stateFor = useCallback((key: string): WorkState => saved[key] ?? EMPTY_WORK, [saved])

  const celebrate = useCallback(() => {
    playChime()
    setBurst((n) => n + 1)
  }, [])
  const { challenge, quiz } = useModuleQuiz({
    module: 'word-problems',
    challenges: wordSet.challenges,
    enabled: quizOn,
    isSolved: (c) => wordSet.isSolved(c, { stateFor }),
    onCelebrate: celebrate,
    progress,
  })

  const problem = quizOn ? challenge : wordProblems[index]
  const key = quizOn ? challenge.id : `free:${problem.id}`
  const work = stateFor(key)
  const setWork = (w: WorkState) => setSaved((all) => ({ ...all, [key]: w }))

  return {
    stars: quiz.score,
    total: wordSet.challenges.length,
    panel: (
      <StoryPanel
        problem={problem}
        index={index}
        count={wordProblems.length}
        work={work}
        quizOn={quizOn}
        onIndex={setIndex}
        onWork={setWork}
        onReset={() => setWork(EMPTY_WORK)}
        onQuizChange={setQuizOn}
        quiz={quiz}
      />
    ),
    stage: (
      <>
        <MathCanvas key="word-problems" resetKey="word-problems" cameraPosition={[0, 3, 12]} maxDistance={30} label={storyLabel(problem, work)}>
          <StoryScene x={work.x} y={work.y} op={work.op} color={color} burstKey={burst} />
        </MathCanvas>
        <StoryOverlay problem={problem} work={work} />
      </>
    ),
  }
}

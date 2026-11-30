import { useCallback, useState } from 'react'
import { BalanceOverlay } from '../../components/panels/BalanceOverlay'
import { BalancePanel } from '../../components/panels/BalancePanel'
import { getModule } from '../../data/mathModules'
import { balanceLabel } from '../../data/sceneLabels'
import { DEFAULT_PUZZLE, PUZZLES, applyOp, balanceChallenges, isSolvedEq, type Eq, type Op, type PuzzleId } from '../../data/balance'
import { balanceSet } from '../../engine/challengeSets'
import { useModuleQuiz } from '../../hooks/useModuleQuiz'
import { playChime } from '../../utils/soundEffects'
import { BalanceScene, MathCanvas } from '../shared'
import type { ModuleRuntime, ProgressApi } from '../types'

const startOf = (key: string): Eq => {
  if (key.startsWith('free:')) return PUZZLES[key.slice(5) as PuzzleId].eq
  return PUZZLES[balanceChallenges.find((c) => c.id === key)!.puzzle].eq
}

/**
 * Algebraic Balance. A scale belongs to one practice at a time (a free puzzle, or one
 * challenge); its history of equations makes Undo and the move count simple.
 */
export function useBalanceModule(progress: ProgressApi): ModuleRuntime {
  const { color } = getModule('balance')
  const [puzzle, setPuzzle] = useState<PuzzleId>(DEFAULT_PUZZLE)
  const [amount, setAmount] = useState(1)
  const [saved, setSaved] = useState<{ key: string; history: Eq[] } | null>(null)
  const [quizOn, setQuizOn] = useState(false)
  const [burst, setBurst] = useState(0)

  const historyFor = useCallback((key: string): Eq[] => (saved && saved.key === key ? saved.history : [startOf(key)]), [saved])

  const celebrate = useCallback(() => {
    playChime()
    setBurst((n) => n + 1)
  }, [])
  const { challenge, quiz } = useModuleQuiz({
    module: 'balance',
    challenges: balanceSet.challenges,
    enabled: quizOn,
    isSolved: (c) =>
      balanceSet.isSolved(c, {
        stateFor: (id) => {
          const h = historyFor(id)
          return { eq: h[h.length - 1], moves: h.length - 1 }
        },
      }),
    onCelebrate: celebrate,
    progress,
  })

  const key = quizOn ? challenge.id : `free:${puzzle}`
  const history = historyFor(key)
  const eq = history[history.length - 1]
  const moves = history.length - 1

  const doOp = (op: Op) => setSaved({ key, history: [...history, applyOp(eq, op)] })

  return {
    stars: quiz.score,
    total: balanceSet.challenges.length,
    panel: (
      <BalancePanel
        eq={eq}
        puzzle={puzzle}
        amount={amount}
        canUndo={moves > 0}
        quizOn={quizOn}
        onPuzzle={setPuzzle}
        onAmount={setAmount}
        onOp={doOp}
        onUndo={() => setSaved({ key, history: history.slice(0, -1) })}
        onReset={() => setSaved({ key, history: [startOf(key)] })}
        onQuizChange={setQuizOn}
        challenge={challenge}
        quiz={quiz}
      />
    ),
    stage: (
      <>
        <MathCanvas key="balance" resetKey="balance" cameraPosition={[0, 4, 12]} maxDistance={30} label={balanceLabel(eq, moves)}>
          <BalanceScene eq={eq} solved={isSolvedEq(eq)} color={color} burstKey={burst} />
        </MathCanvas>
        <BalanceOverlay eq={eq} moves={moves} />
      </>
    ),
  }
}

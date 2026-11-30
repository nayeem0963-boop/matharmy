import { useThree } from '@react-three/fiber'
import { ParticleBurst } from '../canvas/ParticleBurst'
import { SceneHtml } from '../canvas/SceneHtml'
import { compute, type Operation } from '../../data/wordProblems'

interface StorySceneProps {
  x: number | null
  y: number | null
  op: Operation | null
  color?: string
  burstKey?: number
}

interface Seg {
  len: number
  color: string
  label?: string
  /** Leave a gap before this segment. */
  gap?: boolean
}

const WIDTH = 11
const GROUP_CAP = 40
const COLOURS = { a: '#6366f1', b: '#f59e0b', taken: '#64748b', rest: '#22c55e' }

/** The bar model of the numbers picked: what the calculation looks like. */
function segmentsOf(x: number | null, y: number | null, op: Operation | null, color: string): { segs: Seg[]; note: string } {
  if (x === null) return { segs: [], note: 'Pick the numbers from the story' }
  if (y === null || op === null) {
    return { segs: [{ len: x, color, label: String(x) }], note: y === null ? 'Pick a second number' : 'Pick an operation' }
  }
  switch (op) {
    case '+':
      return { segs: [{ len: x, color, label: String(x) }, { len: y, color: COLOURS.b, label: String(y) }], note: `${x} and ${y} joined: how many altogether?` }
    case '−': {
      if (x < y) return { segs: [{ len: x, color, label: String(x) }], note: `${y} is more than ${x}: cannot take it away` }
      return {
        segs: [{ len: x - y, color: COLOURS.rest, label: '?' }, { len: y, color: COLOURS.taken, label: String(y) }],
        note: `${x} in all, ${y} taken away: how many are left?`,
      }
    }
    case '×': {
      const groups = Math.min(x, GROUP_CAP)
      return {
        segs: Array.from({ length: groups }, (_, i) => ({ len: y, color: i % 2 ? COLOURS.b : color, gap: i > 0, label: groups <= 8 ? String(y) : undefined })),
        note: `${x} groups of ${y}: how many altogether?`,
      }
    }
    case '÷': {
      const n = y > 0 ? Math.floor(x / y) : 0
      const rest = y > 0 ? x - n * y : x
      const segs: Seg[] = Array.from({ length: Math.min(n, GROUP_CAP) }, (_, i) => ({ len: y, color: i % 2 ? COLOURS.b : color, gap: i > 0, label: n <= 8 ? String(y) : undefined }))
      if (rest > 0) segs.push({ len: rest, color: COLOURS.taken, gap: true, label: `${rest} left` })
      return { segs, note: `${x} split into pieces of ${y}: how many pieces?` }
    }
  }
}

export function StoryScene({ x, y, op, color = '#6366f1', burstKey = 0 }: StorySceneProps) {
  const compact = useThree((s) => s.size.height < 450)
  const fit = useThree((s) => Math.min(1, (s.viewport.width * 0.92) / WIDTH))
  const { segs, note } = segmentsOf(x, y, op, color)
  const gaps = segs.filter((s) => s.gap).length
  const gapLen = 0.12
  const total = segs.reduce((t, s) => t + s.len, 0)
  const scale = total > 0 ? (WIDTH - gaps * gapLen) / total : 0
  const lefts = segs.map((_, i) => -WIDTH / 2 + segs.slice(0, i).reduce((t, s) => t + s.len * scale + (s.gap ? gapLen : 0), 0) + (segs[i].gap ? gapLen : 0))
  // Sum of the answer shown above a "+" or "×" bar is left for the learner to work out.
  const known = x !== null && y !== null && op !== null ? compute(x, op, y) : null
  return (
    <group scale={fit} position={[0, compact ? -0.6 : -0.4, 0]}>
      {segs.map((s, i) => {
        const w = s.len * scale
        return (
          <group key={i}>
            <mesh position={[lefts[i] + w / 2, 0.45, 0]} castShadow>
              <boxGeometry args={[Math.max(w, 0.02), 0.9, 1]} />
              <meshStandardMaterial color={s.color} roughness={0.45} />
            </mesh>
            {s.label && w > 0.5 && (
              <SceneHtml position={[lefts[i] + w / 2, 1.25, 0]} center>
                <span className="story-label">{s.label}</span>
              </SceneHtml>
            )}
          </group>
        )
      })}
      <SceneHtml position={[0, -0.45, 0.6]} center>
        <span className="story-note">{note}</span>
      </SceneHtml>
      {known === null && x !== null && y !== null && op !== null && <SceneHtml position={[0, 2.1, 0]} center>
        <span className="story-note">That does not work out evenly</span>
      </SceneHtml>}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <shadowMaterial opacity={0.3} />
      </mesh>
      <ParticleBurst trigger={burstKey} position={[0, 3, 0]} color={color} />
    </group>
  )
}

export default StoryScene

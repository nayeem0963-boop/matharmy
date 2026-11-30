import { useThree } from '@react-three/fiber'
import { ParticleBurst } from '../canvas/ParticleBurst'
import { SceneHtml } from '../canvas/SceneHtml'
import { sideText, type Eq } from '../../data/balance'

interface BalanceSceneProps {
  eq: Eq
  solved: boolean
  color?: string
  burstKey?: number
}

const PAN_X = 3.4
const BEAM_Y = 3.4
const UNIT = 0.42
const COLS = 8

function Pan({ side, xs, ones, color }: { side: -1 | 1; xs: number; ones: number; color: string }) {
  const cx = side * PAN_X
  const xWidth = 0.88
  const xStart = -((xs - 1) * xWidth) / 2
  const unitStart = -((Math.min(ones, COLS) - 1) * (UNIT + 0.06)) / 2
  return (
    <group position={[cx, 0, 0]}>
      {/* strings up to the beam */}
      <mesh position={[0, (BEAM_Y + 0.4) / 2 + 0.05, 0]}>
        <boxGeometry args={[0.04, BEAM_Y - 0.4, 0.04]} />
        <meshStandardMaterial color="#94a3b8" />
      </mesh>
      <mesh position={[0, 0.3, 0.2]} receiveShadow>
        <boxGeometry args={[4.9, 0.16, 4.2]} />
        <meshStandardMaterial color="#64748b" roughness={0.6} />
      </mesh>
      {Array.from({ length: xs }, (_, i) => (
        <mesh key={`x${i}`} position={[xStart + i * xWidth, 0.38 + xWidth / 2, -0.7]} castShadow>
          <boxGeometry args={[xWidth * 0.92, xWidth * 0.92, xWidth * 0.92]} />
          <meshStandardMaterial color={color} roughness={0.4} />
        </mesh>
      ))}
      {Array.from({ length: ones }, (_, i) => {
        const col = i % COLS
        const row = Math.floor(i / COLS)
        const cols = Math.min(COLS, ones - row * COLS)
        const start = -((cols - 1) * (UNIT + 0.06)) / 2
        return (
          <mesh
            key={`o${i}`}
            position={[(row === 0 ? unitStart : start) + col * (UNIT + 0.06), 0.38 + UNIT / 2, 0.55 + row * (UNIT + 0.08)]}
            castShadow
          >
            <boxGeometry args={[UNIT, UNIT, UNIT]} />
            <meshStandardMaterial color="#fbbf24" roughness={0.4} />
          </mesh>
        )
      })}
    </group>
  )
}

/** A level balance: x blocks (rose) and loose ones (yellow) on each pan. */
export function BalanceScene({ eq, solved, color = '#f43f5e', burstKey = 0 }: BalanceSceneProps) {
  const compact = useThree((s) => s.size.height < 450)
  return (
    <group scale={compact ? 0.62 : 0.85} position={[0, compact ? -1.2 : -1.4, 0]}>
      {/* stand and beam */}
      <mesh position={[0, 0.1, 0]} receiveShadow>
        <boxGeometry args={[2.4, 0.2, 1.6]} />
        <meshStandardMaterial color="#475569" />
      </mesh>
      <mesh position={[0, BEAM_Y / 2 + 0.2, -0.3]}>
        <boxGeometry args={[0.3, BEAM_Y + 0.4, 0.3]} />
        <meshStandardMaterial color="#475569" />
      </mesh>
      <mesh position={[0, BEAM_Y + 0.4, 0]}>
        <boxGeometry args={[PAN_X * 2 + 0.6, 0.18, 0.3]} />
        <meshStandardMaterial color={solved ? '#4ade80' : '#cbd5e1'} />
      </mesh>
      <Pan side={-1} xs={eq.a} ones={eq.b} color={color} />
      <Pan side={1} xs={eq.c} ones={eq.d} color={color} />
      <SceneHtml position={[-PAN_X, 0.1, 2.9]} center>
        <span className="balance-label">{sideText(eq.a, eq.b)}</span>
      </SceneHtml>
      <SceneHtml position={[PAN_X, 0.1, 2.9]} center>
        <span className="balance-label">{sideText(eq.c, eq.d)}</span>
      </SceneHtml>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <shadowMaterial opacity={0.3} />
      </mesh>
      <ParticleBurst trigger={burstKey} position={[0, 5, 0]} color={color} />
    </group>
  )
}

export default BalanceScene

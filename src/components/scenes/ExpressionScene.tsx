import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useThree } from '@react-three/fiber'
import { ParticleBurst } from '../canvas/ParticleBurst'
import { SceneHtml } from '../canvas/SceneHtml'
import { MAX_A, MAX_B, MAX_N, type ExprState } from '../../data/expressions'

interface ExpressionSceneProps {
  state: ExprState
  color?: string
  burstKey?: number
}

const STEP = 0.5
const CUBE = 0.44
const LOOSE_COLS = 4
const LOOSE_PER_COL = 5
const GAP = 1
const WIDTH = MAX_N * STEP + GAP + LOOSE_COLS * STEP
const LEFT = -WIDTH / 2

/** n columns of a cubes, then b loose cubes: the picture of a·n + b. */
export function ExpressionScene({ state, color = '#d946ef', burstKey = 0 }: ExpressionSceneProps) {
  const { a, b, n } = state
  const compact = useThree((s) => s.size.height < 450)
  const fit = useThree((s) => Math.min(1.1, (s.viewport.width * 0.9) / WIDTH, (s.viewport.height * 0.7) / (MAX_A * STEP + 1.5)))

  const groups = useRef<THREE.InstancedMesh>(null)
  const loose = useRef<THREE.InstancedMesh>(null)
  const maxGroupCubes = MAX_A * MAX_N

  const colours = useMemo(() => [new THREE.Color(color), new THREE.Color(color).offsetHSL(0, 0, -0.14)], [color])

  useLayoutEffect(() => {
    const m = groups.current
    if (!m) return
    const o = new THREE.Object3D()
    let k = 0
    for (let g = 0; g < n; g++) {
      for (let r = 0; r < a; r++) {
        o.position.set(LEFT + g * STEP + CUBE / 2, CUBE / 2 + r * STEP, 0)
        o.updateMatrix()
        m.setMatrixAt(k, o.matrix)
        m.setColorAt(k, colours[g % 2])
        k++
      }
    }
    m.count = k
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  }, [a, n, colours])

  useLayoutEffect(() => {
    const m = loose.current
    if (!m) return
    const o = new THREE.Object3D()
    for (let i = 0; i < b; i++) {
      const col = Math.floor(i / LOOSE_PER_COL)
      const row = i % LOOSE_PER_COL
      o.position.set(LEFT + MAX_N * STEP + GAP + col * STEP + CUBE / 2, CUBE / 2 + row * STEP, 0)
      o.updateMatrix()
      m.setMatrixAt(i, o.matrix)
    }
    m.count = b
    m.instanceMatrix.needsUpdate = true
  }, [b])

  return (
    <group scale={fit} position={[0, compact ? -1.6 : -2, 0]}>
      <instancedMesh ref={groups} args={[undefined, undefined, maxGroupCubes]} frustumCulled={false} castShadow>
        <boxGeometry args={[CUBE, CUBE, CUBE]} />
        <meshStandardMaterial roughness={0.4} />
      </instancedMesh>
      <instancedMesh ref={loose} args={[undefined, undefined, MAX_B]} frustumCulled={false} castShadow>
        <boxGeometry args={[CUBE, CUBE, CUBE]} />
        <meshStandardMaterial color="#fbbf24" roughness={0.4} />
      </instancedMesh>
      <mesh position={[0, -0.04, 0]} receiveShadow>
        <boxGeometry args={[WIDTH + 1, 0.08, 1.2]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      <SceneHtml position={[LEFT + (Math.max(n, 1) * STEP) / 2, -0.4, 0.3]} center>
        <span className="expr-label">
          {n} {n === 1 ? 'group' : 'groups'} of {a}
        </span>
      </SceneHtml>
      <SceneHtml position={[LEFT + MAX_N * STEP + GAP + (LOOSE_COLS * STEP) / 2, -0.4, 0.3]} center>
        <span className="expr-label">{b} loose</span>
      </SceneHtml>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.09, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <shadowMaterial opacity={0.3} />
      </mesh>
      <ParticleBurst trigger={burstKey} position={[0, 3.5, 0]} color={color} />
    </group>
  )
}

export default ExpressionScene

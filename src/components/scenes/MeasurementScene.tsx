import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useThree, type ThreeEvent } from '@react-three/fiber'
import { ParticleBurst } from '../canvas/ParticleBurst'
import { SceneHtml } from '../canvas/SceneHtml'
import { MAX_MM, clampMm } from '../../data/measurement'

interface MeasurementSceneProps {
  mm: number
  color?: string
  /** Set the length by clicking on the ruler. */
  onSet?: (mm: number) => void
  burstKey?: number
}

const MM = 0.09
const LEFT = -(MAX_MM * MM) / 2
const x = (mm: number) => LEFT + mm * MM

/** A 30 cm ruler with centimetre and millimetre marks, and a bar that starts at 0. */
export function MeasurementScene({ mm, color = '#f97316', onSet, burstKey = 0 }: MeasurementSceneProps) {
  const compact = useThree((s) => s.size.height < 450)
  // Fit the whole 30 cm ruler across the stage, whatever its shape.
  const fit = useThree((s) => Math.min(1, (s.viewport.width * 0.94) / (MAX_MM * MM + 0.6)))
  const ticks = useRef<THREE.InstancedMesh>(null)
  const group = useRef<THREE.Group>(null)

  const marks = useMemo(() => Array.from({ length: MAX_MM + 1 }, (_, i) => i), [])
  useLayoutEffect(() => {
    const m = ticks.current
    if (!m) return
    const o = new THREE.Object3D()
    marks.forEach((i) => {
      const long = i % 10 === 0 ? 0.55 : i % 5 === 0 ? 0.4 : 0.25
      o.position.set(x(i), 0.12, 0.7 - long / 2)
      o.scale.set(i % 10 === 0 ? 0.035 : 0.02, 0.03, long)
      o.updateMatrix()
      m.setMatrixAt(i, o.matrix)
    })
    m.instanceMatrix.needsUpdate = true
  }, [marks])

  const length = mm * MM
  return (
    <group ref={group} scale={fit} position={[0, compact ? -0.5 : -0.4, 0]}>
      {/* the ruler */}
      <mesh position={[0, 0.05, 0]} receiveShadow>
        <boxGeometry args={[MAX_MM * MM + 0.4, 0.1, 1.6]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
      </mesh>
      <instancedMesh ref={ticks} args={[undefined, undefined, marks.length]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="#0f172a" />
      </instancedMesh>
      {Array.from({ length: 7 }, (_, i) => i * 5).map((cm) => (
        <SceneHtml key={cm} position={[x(cm * 10), 0.1, -0.25]} center>
          <span className="measure-label">{cm}</span>
        </SceneHtml>
      ))}

      {/* the bar, lying along the top of the ruler's start */}
      {length > 0 && (
        <mesh position={[LEFT + length / 2, 0.45, -1.5]} castShadow>
          <boxGeometry args={[length, 0.6, 1]} />
          <meshStandardMaterial color={color} roughness={0.4} />
        </mesh>
      )}
      {/* a guide line from the end of the bar down the ruler */}
      <mesh position={[x(mm), 0.2, -0.45]}>
        <boxGeometry args={[0.05, 0.05, 2.4]} />
        <meshBasicMaterial color="#fde047" />
      </mesh>

      {/* click anywhere along the ruler to set the length */}
      <mesh
        position={[0, 0.3, -0.3]}
        rotation={[-Math.PI / 2, 0, 0]}
        visible={false}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation()
          const local = group.current?.worldToLocal(e.point.clone())
          if (local) onSet?.(clampMm((local.x - LEFT) / MM))
        }}
      >
        <planeGeometry args={[MAX_MM * MM + 2, 4]} />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <shadowMaterial opacity={0.3} />
      </mesh>
      <ParticleBurst trigger={burstKey} position={[0, 3, -1]} color={color} />
    </group>
  )
}

export default MeasurementScene

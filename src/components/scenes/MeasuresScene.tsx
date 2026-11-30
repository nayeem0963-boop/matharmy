import { useMemo } from 'react'
import * as THREE from 'three'
import { useThree } from '@react-three/fiber'
import { ParticleBurst } from '../canvas/ParticleBurst'
import { SceneHtml } from '../canvas/SceneHtml'
import { MAX_CAPACITY, MAX_MASS, type MeasureMode } from '../../data/measures'

interface MeasuresSceneProps {
  mode: MeasureMode
  /** Grams, millilitres, or minutes since midnight. */
  value: number
  color?: string
  burstKey?: number
}

const DEG = Math.PI / 180

/* ---------- Kitchen scale: weights on a pan and a dial ---------- */

function weightsOf(g: number): number[] {
  const sizes: number[] = []
  let left = g
  for (const [unit, size] of [[1000, 0.8], [500, 0.62], [100, 0.46], [50, 0.34]] as const) {
    const n = Math.floor(left / unit)
    left -= n * unit
    for (let i = 0; i < n; i++) sizes.push(size)
  }
  return sizes
}

function Scale({ g, color }: { g: number; color: string }) {
  const weights = weightsOf(g)
  const total = weights.reduce((t, s) => t + s + 0.12, 0)
  const lefts = weights.map((_, i) => -total / 2 + weights.slice(0, i).reduce((t, w) => t + w + 0.12, 0))
  const needle = (-150 + (g / MAX_MASS) * 300) * DEG
  return (
    <group>
      <mesh position={[0, 0.4, 0]} receiveShadow>
        <boxGeometry args={[6, 0.8, 3]} />
        <meshStandardMaterial color="#475569" />
      </mesh>
      <mesh position={[0, 0.9, 0.4]} receiveShadow>
        <boxGeometry args={[5.4, 0.1, 2]} />
        <meshStandardMaterial color="#94a3b8" />
      </mesh>
      {weights.map((s, i) => {
        const px = lefts[i] + s / 2
        return (
          <mesh key={i} position={[px, 0.95 + s / 2, 0.4]} castShadow>
            <boxGeometry args={[s, s, s]} />
            <meshStandardMaterial color={color} roughness={0.4} />
          </mesh>
        )
      })}
      {/* the dial */}
      <group position={[0, 3.6, -1.2]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[1.6, 1.6, 0.2, 48]} />
          <meshStandardMaterial color="#f1f5f9" />
        </mesh>
        {Array.from({ length: 11 }, (_, i) => {
          const a = (-150 + i * 30) * DEG
          return (
            <mesh key={i} position={[Math.sin(a) * 1.35, Math.cos(a) * 1.35, 0.12]} rotation={[0, 0, -a]}>
              <boxGeometry args={[0.06, i % 2 === 0 ? 0.3 : 0.18, 0.02]} />
              <meshBasicMaterial color="#0f172a" />
            </mesh>
          )
        })}
        <group rotation={[0, 0, -needle]} position={[0, 0, 0.16]}>
          <mesh position={[0, 0.6, 0]}>
            <boxGeometry args={[0.08, 1.2, 0.04]} />
            <meshBasicMaterial color="#ef4444" />
          </mesh>
        </group>
        <mesh position={[0, 0, 0.18]}>
          <sphereGeometry args={[0.1, 16, 8]} />
          <meshBasicMaterial color="#0f172a" />
        </mesh>
        <SceneHtml position={[0, -0.55, 0.2]} center>
          <span className="measure-label">0 – 5 kg</span>
        </SceneHtml>
      </group>
    </group>
  )
}

/* ---------- Measuring jug ---------- */

const JUG_H = 4.4
const JUG_R = 1.2

function Jug({ ml }: { ml: number }) {
  const h = (ml / MAX_CAPACITY) * JUG_H
  const ticks = Array.from({ length: 9 }, (_, i) => i) // every 250 mL
  return (
    <group>
      <mesh position={[0, JUG_H / 2, 0]}>
        <cylinderGeometry args={[JUG_R, JUG_R, JUG_H, 40, 1, true]} />
        <meshStandardMaterial color="#cbd5e1" transparent opacity={0.25} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[JUG_R, JUG_R, 0.06, 40]} />
        <meshStandardMaterial color="#94a3b8" />
      </mesh>
      {h > 0 && (
        <mesh position={[0, h / 2, 0]}>
          <cylinderGeometry args={[JUG_R - 0.04, JUG_R - 0.04, h, 40]} />
          <meshStandardMaterial color="#38bdf8" transparent opacity={0.8} />
        </mesh>
      )}
      {ticks.map((i) => {
        const y = (i * 250 * JUG_H) / MAX_CAPACITY
        const major = i % 2 === 0
        return (
          <mesh key={i} position={[JUG_R + (major ? 0.22 : 0.12), y, 0]}>
            <boxGeometry args={[major ? 0.45 : 0.25, 0.04, 0.04]} />
            <meshBasicMaterial color="#f8fafc" />
          </mesh>
        )
      })}
      {[0, 500, 1000, 1500, 2000].map((v) => (
        <SceneHtml key={v} position={[JUG_R + 0.8, (v * JUG_H) / MAX_CAPACITY, 0]} center>
          <span className="measure-label">{v === 0 ? '0' : v % 1000 === 0 ? `${v / 1000} L` : `${v} mL`}</span>
        </SceneHtml>
      ))}
    </group>
  )
}

/* ---------- Clock ---------- */

function Clock({ minutes, color }: { minutes: number; color: string }) {
  const minuteAngle = (minutes % 60) * 6 * DEG
  const hourAngle = (minutes % 720) * 0.5 * DEG
  const ticks = useMemo(() => Array.from({ length: 60 }, (_, i) => i), [])
  return (
    <group position={[0, 2.8, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[2.7, 2.7, 0.3, 64]} />
        <meshStandardMaterial color="#f1f5f9" />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.02]}>
        <cylinderGeometry args={[2.85, 2.85, 0.28, 64]} />
        <meshStandardMaterial color={color} />
      </mesh>
      {ticks.map((i) => {
        const a = i * 6 * DEG
        const hour = i % 5 === 0
        const r = hour ? 2.35 : 2.45
        return (
          <mesh key={i} position={[Math.sin(a) * r, Math.cos(a) * r, 0.17]} rotation={[0, 0, -a]}>
            <boxGeometry args={[hour ? 0.07 : 0.03, hour ? 0.3 : 0.14, 0.02]} />
            <meshBasicMaterial color="#0f172a" />
          </mesh>
        )
      })}
      {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => {
        const a = n * 30 * DEG
        return (
          <SceneHtml key={n} position={[Math.sin(a) * 1.8, Math.cos(a) * 1.8, 0.2]} center>
            <span className="clock-number">{n}</span>
          </SceneHtml>
        )
      })}
      <group rotation={[0, 0, -hourAngle]} position={[0, 0, 0.2]}>
        <mesh position={[0, 0.55, 0]}>
          <boxGeometry args={[0.16, 1.1, 0.05]} />
          <meshBasicMaterial color="#0f172a" />
        </mesh>
      </group>
      <group rotation={[0, 0, -minuteAngle]} position={[0, 0, 0.24]}>
        <mesh position={[0, 0.85, 0]}>
          <boxGeometry args={[0.09, 1.7, 0.05]} />
          <meshBasicMaterial color="#ef4444" />
        </mesh>
      </group>
      <mesh position={[0, 0, 0.27]}>
        <sphereGeometry args={[0.12, 16, 8]} />
        <meshBasicMaterial color="#0f172a" />
      </mesh>
    </group>
  )
}

/** One of three instruments: a kitchen scale, a measuring jug or a clock. */
export function MeasuresScene({ mode, value, color = '#ec4899', burstKey = 0 }: MeasuresSceneProps) {
  const compact = useThree((s) => s.size.height < 450)
  const fit = useThree((s) => Math.min(1, (s.viewport.height * 0.8) / 6, (s.viewport.width * 0.92) / 7))
  return (
    <group scale={compact ? Math.min(fit, 0.7) : fit} position={[0, compact ? -1.6 : -2.2, 0]}>
      {mode === 'mass' && <Scale g={value} color={color} />}
      {mode === 'capacity' && <Jug ml={value} />}
      {mode === 'time' && <Clock minutes={value} color={color} />}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <shadowMaterial opacity={0.3} />
      </mesh>
      <ParticleBurst trigger={burstKey} position={[0, 5, 0]} color={color} />
    </group>
  )
}

export default MeasuresScene

import { useMemo } from 'react'
import * as THREE from 'three'
import type { DeviceFace } from '../../data/devices'

/**
 * A slack cable sagging between two connectors. A flat rod reads as wire,
 * not a cable — real patch cords droop under their own weight, so the
 * middle control point sits below the line between the endpoints.
 */
function cableCurve(face: DeviceFace) {
  const a = face.ports[0]
  const b = face.ports[face.ports.length - 1]
  if (!a || !b) return null

  // Face-space millimetres to scene-unit metres, laid out along the
  // chassis X axis with a scale that matches Phase A's 320mm body.
  const MM = 0.001
  const len = 0.32
  const step = len / face.width

  const ax = (a.x + (a.w ?? 24) / 2 - face.width / 2) * step
  const bx = (b.x + (b.w ?? 24) / 2 - face.width / 2) * step
  const sag = Math.max(0.04, Math.abs(bx - ax) * 0.22)

  const pts = [
    new THREE.Vector3(ax, 0, 0),
    new THREE.Vector3(ax + (bx - ax) * 0.25, -sag * 0.55, 0),
    new THREE.Vector3(ax + (bx - ax) * 0.5, -sag, 0),
    new THREE.Vector3(ax + (bx - ax) * 0.75, -sag * 0.55, 0),
    new THREE.Vector3(bx, 0, 0),
  ]

  return { curve: new THREE.CatmullRomCurve3(pts), ax, bx, radius: 4 * MM }
}

/** Glossy moulded boot at each end of the cable, coloured by type. */
function Boot({ x, radius, color, flipped }: { x: number; radius: number; color: string; flipped: boolean }) {
  const len = radius * 4
  return (
    <group position={[x + (flipped ? -len / 2 : len / 2), 0, 0]} rotation={[0, 0, Math.PI / 2]}>
      <mesh castShadow>
        <cylinderGeometry args={[radius * 1.4, radius, len, 16]} />
        <meshPhysicalMaterial color={color} roughness={0.45} clearcoat={0.4} clearcoatRoughness={0.3} />
      </mesh>
    </group>
  )
}

export function CableChassis({ face }: { face: DeviceFace }) {
  const data = useMemo(() => cableCurve(face), [face])

  if (!data) return null

  const isFibre = face.ports[0]?.type === 'fiber'
  const jacket = isFibre ? '#e0a82e' : '#1f4fa8'
  const boot = isFibre ? '#3b3a38' : '#0a1a3b'

  return (
    <group>
      <mesh castShadow>
        <tubeGeometry args={[data.curve, 64, data.radius, 12, false]} />
        <meshStandardMaterial color={jacket} roughness={0.55} metalness={0.05} />
      </mesh>

      <Boot x={data.ax} radius={data.radius * 1.4} color={boot} flipped />
      <Boot x={data.bx} radius={data.radius * 1.4} color={boot} flipped={false} />
    </group>
  )
}

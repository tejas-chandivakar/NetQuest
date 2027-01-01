import { useState } from 'react'
import { DoubleSide, AdditiveBlending } from 'three'
import type { ThreeEvent } from '@react-three/fiber'
import type { DeviceFace, DevicePort, DeviceLed } from '../../data/devices'
import type { Selection } from '../DevicePanel'
import { portPlacement, ledPlacement, chassisSize } from './dimensions'
import { Connector } from './connectors'

const ACCENT = '#7C3AED'

function stop(e: ThreeEvent<PointerEvent | MouseEvent>) {
  e.stopPropagation()
}

export function Port3D({
  face,
  port,
  z,
  selected,
  onSelect,
}: {
  face: DeviceFace
  port: DevicePort
  z: number
  selected: boolean
  onSelect: (s: Selection) => void
}) {
  const [hover, setHover] = useState(false)
  const p = portPlacement(face, port)
  const active = selected || hover

  return (
    <group position={[p.x, p.y, z]}>
      <Connector port={port} w={p.w} h={p.h} />

      {/* invisible pick target, kept a touch larger than the connector */}
      <mesh
        visible={false}
        onClick={(e) => {
          stop(e)
          onSelect({ kind: 'port', port })
        }}
        onPointerOver={(e) => {
          stop(e)
          setHover(true)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          setHover(false)
          document.body.style.cursor = 'auto'
        }}
      >
        <boxGeometry args={[p.w * 1.12, p.h * 1.12, 0.004]} />
      </mesh>

      {/* selection ring sits proud of the panel so it reads at any angle */}
      {active && (
        <mesh position={[0, 0, 0.0012]}>
          <ringGeometry args={[Math.max(p.w, p.h) * 0.62, Math.max(p.w, p.h) * 0.74, 28]} />
          <meshBasicMaterial
            color={selected ? ACCENT : '#a78bfa'}
            transparent
            opacity={selected ? 0.95 : 0.6}
            side={DoubleSide}
          />
        </mesh>
      )}
    </group>
  )
}

export function Led3D({
  face,
  led,
  z,
  selected,
  onSelect,
}: {
  face: DeviceFace
  led: DeviceLed
  z: number
  selected: boolean
  onSelect: (s: Selection) => void
}) {
  const [hover, setHover] = useState(false)
  const l = ledPlacement(face, led)
  const lit = selected || hover
  const tint = selected ? ACCENT : '#3ddc84'

  return (
    <group position={[l.x, l.y, z]}>
      {/* recessed housing the lens sits in */}
      <mesh position={[0, 0, -0.0012]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[l.r * 1.45, l.r * 1.45, 0.0024, 20]} />
        <meshStandardMaterial color="#0a0c10" roughness={0.9} />
      </mesh>

      {/* the lit lens */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[l.r, l.r, 0.0014, 20]} />
        <meshStandardMaterial
          color={tint}
          emissive={tint}
          emissiveIntensity={lit ? 3.2 : 1.6}
          roughness={0.25}
          toneMapped={false}
        />
      </mesh>

      {/* additive halo — cheap stand-in for a bloom pass */}
      <mesh position={[0, 0, 0.0008]}>
        <circleGeometry args={[l.r * (lit ? 3.4 : 2.4), 24]} />
        <meshBasicMaterial
          color={tint}
          transparent
          opacity={lit ? 0.38 : 0.2}
          blending={AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      <mesh
        visible={false}
        onClick={(e) => {
          stop(e)
          onSelect({ kind: 'led', led })
        }}
        onPointerOver={(e) => {
          stop(e)
          setHover(true)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          setHover(false)
          document.body.style.cursor = 'auto'
        }}
      >
        <boxGeometry args={[l.r * 4, l.r * 4, 0.004]} />
      </mesh>
    </group>
  )
}

export function FaceParts({
  face,
  back,
  selected,
  onSelect,
}: {
  face: DeviceFace
  back: boolean
  selected: Selection
  onSelect: (s: Selection) => void
}) {
  const c = chassisSize(face.style)
  const zOff = back ? -c.d / 2 - 0.0002 : c.d / 2 + 0.0002

  return (
    <group position={[0, 0, zOff]} rotation={back ? [0, Math.PI, 0] : [0, 0, 0]}>
      {face.ports.map((p) => (
        <Port3D
          key={p.id}
          face={face}
          port={p}
          z={0}
          selected={selected?.kind === 'port' && selected.port.id === p.id}
          onSelect={onSelect}
        />
      ))}
      {face.leds.map((l) => (
        <Led3D
          key={l.id}
          face={face}
          led={l}
          z={0}
          selected={selected?.kind === 'led' && selected.led.id === l.id}
          onSelect={onSelect}
        />
      ))}
    </group>
  )
}

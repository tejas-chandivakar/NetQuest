import { useState } from 'react'
import type { ThreeEvent } from '@react-three/fiber'
import type { DeviceFace, DevicePort, DeviceLed } from '../../data/devices'
import type { Selection } from '../DevicePanel'
import { PORT_COLOR, portPlacement, ledPlacement, chassisSize } from './dimensions'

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
  const depth = 0.009
  const base = PORT_COLOR[port.type]

  return (
    <group position={[p.x, p.y, z]}>
      {/* recessed cavity */}
      <mesh position={[0, 0, -depth / 2]}>
        <boxGeometry args={[p.w, p.h, depth]} />
        <meshStandardMaterial color="#05070a" roughness={0.95} metalness={0} />
      </mesh>

      {/* connector shell — the clickable target */}
      <mesh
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
        <boxGeometry args={[p.w * 1.08, p.h * 1.08, 0.0016]} />
        <meshStandardMaterial
          color={selected ? ACCENT : hover ? '#a78bfa' : base}
          emissive={selected ? ACCENT : hover ? ACCENT : '#000000'}
          emissiveIntensity={selected ? 0.5 : hover ? 0.25 : 0}
          metalness={0.6}
          roughness={0.4}
        />
      </mesh>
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

  return (
    <mesh
      position={[l.x, l.y, z]}
      rotation={[Math.PI / 2, 0, 0]}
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
      <cylinderGeometry args={[l.r, l.r, 0.0014, 20]} />
      <meshStandardMaterial
        color={selected ? ACCENT : '#3ddc84'}
        emissive={selected ? ACCENT : '#3ddc84'}
        emissiveIntensity={lit ? 2.4 : 1.1}
        roughness={0.3}
      />
    </mesh>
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

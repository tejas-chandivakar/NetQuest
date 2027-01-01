import { useState, useRef, useEffect } from 'react'
import { DoubleSide, AdditiveBlending } from 'three'
import type { Group } from 'three'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import type { DeviceFace, DevicePort, DeviceLed } from '../../data/devices'
import type { Selection } from '../DevicePanel'
import { portPlacement, ledPlacement, chassisSize } from './dimensions'
import { Connector } from './connectors'

const ACCENT = '#7C3AED'

function stop(e: ThreeEvent<PointerEvent | MouseEvent>) {
  e.stopPropagation()
}

/** Floating caption; never takes pointer events or the raycast stops working. */
function Caption({ text, muted }: { text: string; muted?: boolean }) {
  return (
    <Html center distanceFactor={0.2} zIndexRange={[20, 0]} style={{ pointerEvents: 'none', userSelect: 'none' }}>
      <div
        style={{
          whiteSpace: 'nowrap',
          padding: '2px 7px',
          borderRadius: 6,
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: '0.02em',
          color: muted ? '#e8e6f5' : '#ffffff',
          background: muted ? 'rgba(18,16,32,0.88)' : ACCENT,
          boxShadow: '0 2px 8px rgba(0,0,0,0.35)',
        }}
      >
        {text}
      </div>
    </Html>
  )
}

/** Thin stalk tying an exploded part back to its place on the panel. */
function Leader({ length }: { length: number }) {
  return (
    <mesh position={[0, 0, -length / 2]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.0004, 0.0004, length, 6]} />
      <meshBasicMaterial color={ACCENT} transparent opacity={0.5} />
    </mesh>
  )
}

export function Port3D({
  face,
  port,
  z,
  selected,
  label,
  row,
  onSelect,
}: {
  face: DeviceFace
  port: DevicePort
  z: number
  selected: boolean
  label: boolean
  row: number
  onSelect: (s: Selection) => void
}) {
  const [hover, setHover] = useState(false)
  const p = portPlacement(face, port)
  const active = selected || hover

  return (
    <group position={[p.x, p.y, z]}>
      <Connector port={port} w={p.w} h={p.h} />

      {(hover || label) && (
        <group position={[0, p.h * (hover ? 0.95 : 0.95 + (row % 3) * 1.15), 0.006]}>
          <Caption text={port.label} muted={!hover} />
        </group>
      )}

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
  label,
  onSelect,
}: {
  face: DeviceFace
  led: DeviceLed
  z: number
  selected: boolean
  label: boolean
  onSelect: (s: Selection) => void
}) {
  const [hover, setHover] = useState(false)
  const l = ledPlacement(face, led)
  const lit = selected || hover
  const tint = selected ? ACCENT : '#3ddc84'

  return (
    <group position={[l.x, l.y, z]}>
      {(hover || label) && (
        <group position={[0, l.r * 4.5, 0.006]}>
          <Caption text={led.label} muted={!hover} />
        </group>
      )}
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
  exploded,
}: {
  face: DeviceFace
  back: boolean
  selected: Selection
  onSelect: (s: Selection) => void
  exploded: boolean
}) {
  const c = chassisSize(face.style)
  const zOff = back ? -c.d / 2 - 0.0002 : c.d / 2 + 0.0002
  const lift = Math.max(c.w, c.d) * 0.16
  const group = useRef<Group>(null)
  const invalidate = useThree((s) => s.invalidate)

  // Ease the whole connector layer off the panel rather than moving each
  // part, so the row stays readable as it lifts.
  useFrame(() => {
    const g = group.current
    if (!g) return
    const want = exploded ? lift : 0
    if (Math.abs(g.position.z - want) > lift * 0.004) {
      g.position.z += (want - g.position.z) * 0.14
      invalidate()
    } else if (g.position.z !== want) {
      g.position.z = want
    }
  })

  // Kick the renderer when the toggle flips, so the lerp actually starts.
  useEffect(() => { invalidate() }, [exploded, invalidate])

  return (
    <group position={[0, 0, zOff]} rotation={back ? [0, Math.PI, 0] : [0, 0, 0]}>
      <group ref={group}>
      {exploded && <Leader length={lift} />}
      {face.ports.map((p, i) => (
        <Port3D
          key={p.id}
          face={face}
          port={p}
          z={0}
          selected={selected?.kind === 'port' && selected.port.id === p.id}
          label={exploded}
          row={i}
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
          label={exploded}
          onSelect={onSelect}
        />
      ))}
      </group>
    </group>
  )
}

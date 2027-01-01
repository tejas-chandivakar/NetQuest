import { useRef, useEffect, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ACESFilmicToneMapping, Vector3 } from 'three'
import { OrbitControls, Environment, ContactShadows } from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import type { DeviceFace } from '../../data/devices'
import type { Selection } from '../DevicePanel'
import { chassisSize, portPlacement, ledPlacement } from './dimensions'
import { Chassis } from './Chassis'
import { FaceParts } from './Parts'

export type ViewPreset = 'front' | 'back' | 'top' | 'angle'

function Device({ front, back, selected, onSelect, exploded }: {
  front: DeviceFace
  back?: DeviceFace
  selected: Selection
  onSelect: (s: Selection) => void
  exploded: boolean
}) {
  // Cable connectors live on the cable's own boots, so the flat-panel
  // placement FaceParts does would stack them at the wrong positions.
  const skipParts = front.style === 'cable'

  return (
    <group>
      <Chassis face={front} />
      {!skipParts && (
        <FaceParts face={front} back={false} selected={selected} onSelect={onSelect} exploded={exploded} />
      )}
      {back && <FaceParts face={back} back selected={selected} onSelect={onSelect} exploded={exploded} />}
    </group>
  )
}

/** World-space centre of the selected part, for the orbit centre to ease to. */
function focusPoint(front: DeviceFace, back: DeviceFace | undefined, selected: Selection): Vector3 | null {
  if (!selected) return null

  for (const [face, isBack] of [[front, false], [back, true]] as const) {
    if (!face) continue
    const c = chassisSize(face.style)
    const sign = isBack ? -1 : 1
    const z = sign * (c.d / 2)

    if (selected.kind === 'port' && face.ports.some((p) => p.id === selected.port.id)) {
      const p = portPlacement(face, selected.port)
      return new Vector3(sign * p.x, p.y, z)
    }
    if (selected.kind === 'led' && face.leds.some((l) => l.id === selected.led.id)) {
      const l = ledPlacement(face, selected.led)
      return new Vector3(sign * l.x, l.y, z)
    }
  }

  return null
}

function presetPosition(preset: ViewPreset, d: number) {
  switch (preset) {
    case 'front': return new Vector3(0, 0, d)
    case 'back': return new Vector3(0, 0, -d)
    case 'top': return new Vector3(0, d, 0.001)
    case 'angle': return new Vector3(d * 0.55, d * 0.42, d * 0.72)
  }
}

/**
 * Eases the camera to a preset, and recentres on whatever is selected.
 * Selecting only moves the orbit centre — pulling the camera in as well
 * would throw away the view the reader had just lined up.
 */
function CameraRig({ preset, radius, focus }: { preset: ViewPreset; radius: number; focus: Vector3 | null }) {
  const ref = useRef<OrbitControlsImpl>(null)
  const wantPosition = useRef<Vector3 | null>(null)
  const wantTarget = useRef(new Vector3())

  useEffect(() => {
    wantPosition.current = presetPosition(preset, radius)
    wantTarget.current.set(0, 0, 0)
  }, [preset, radius])

  useEffect(() => {
    if (focus) wantTarget.current.copy(focus)
  }, [focus])

  // Any drag is the reader taking over, so drop the pending move.
  useEffect(() => {
    const controls = ref.current
    if (!controls) return
    const cancel = () => { wantPosition.current = null }
    controls.addEventListener('start', cancel)
    return () => controls.removeEventListener('start', cancel)
  }, [])

  useFrame(() => {
    const controls = ref.current
    if (!controls) return

    let moved = false
    const want = wantPosition.current
    if (want) {
      controls.object.position.lerp(want, 0.14)
      moved = true
      if (controls.object.position.distanceTo(want) < radius * 0.004) {
        controls.object.position.copy(want)
        wantPosition.current = null
      }
    }

    if (controls.target.distanceTo(wantTarget.current) > radius * 0.002) {
      controls.target.lerp(wantTarget.current, 0.14)
      moved = true
    }

    if (moved) controls.update()
  })

  return (
    <OrbitControls
      ref={ref}
      makeDefault
      enablePan={false}
      minDistance={radius * 0.25}
      maxDistance={radius * 2.5}
      enableDamping
      dampingFactor={0.08}
    />
  )
}

export default function DeviceScene({
  front,
  back,
  selected,
  onSelect,
  preset,
  exploded,
}: {
  front: DeviceFace
  back?: DeviceFace
  selected: Selection
  onSelect: (s: Selection) => void
  preset: ViewPreset
  exploded: boolean
}) {
  const c = chassisSize(front.style)
  const radius = Math.max(c.w, c.d) * 1.5
  const focus = useMemo(() => focusPoint(front, back, selected), [front, back, selected])

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      gl={{ antialias: true, toneMapping: ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
      camera={{ fov: 35, near: 0.01, far: 50, position: [radius * 0.55, radius * 0.42, radius * 0.72] }}
      onPointerMissed={() => onSelect(null)}
    >
      {/* three-point studio rig: key above front-left, fill opposite, rim behind */}
      <ambientLight intensity={0.3} />
      <directionalLight
        position={[-radius * 0.8, radius * 1.5, radius * 1.1]}
        intensity={2.4}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[radius * 1.2, radius * 0.5, radius * 0.8]} intensity={0.85} />
      <directionalLight position={[0, radius * 0.6, -radius * 1.4]} intensity={1.1} />

      <Device front={front} back={back} selected={selected} onSelect={onSelect} exploded={exploded} />

      <ContactShadows
        position={[0, -c.h / 2 - 0.004, 0]}
        opacity={0.55}
        scale={radius * 2}
        blur={2.8}
        far={radius}
        resolution={1024}
      />
      <Environment preset="studio" background={false} environmentIntensity={0.55} />
      <CameraRig preset={preset} radius={radius} focus={focus} />
    </Canvas>
  )
}

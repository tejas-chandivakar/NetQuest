import { useRef, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { ACESFilmicToneMapping } from 'three'
import { OrbitControls, Environment, ContactShadows } from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import type { DeviceFace } from '../../data/devices'
import type { Selection } from '../DevicePanel'
import { chassisSize } from './dimensions'
import { Chassis } from './Chassis'
import { FaceParts } from './Parts'

export type ViewPreset = 'front' | 'back' | 'top' | 'angle'

function Device({ front, back, selected, onSelect }: {
  front: DeviceFace
  back?: DeviceFace
  selected: Selection
  onSelect: (s: Selection) => void
}) {
  return (
    <group>
      <Chassis face={front} />
      <FaceParts face={front} back={false} selected={selected} onSelect={onSelect} />
      {back && <FaceParts face={back} back selected={selected} onSelect={onSelect} />}
    </group>
  )
}

/** Drives the camera to a preset without fighting user orbiting. */
function PresetCamera({ preset, radius }: { preset: ViewPreset; radius: number }) {
  const ref = useRef<OrbitControlsImpl>(null)

  useEffect(() => {
    const controls = ref.current
    if (!controls) return
    const cam = controls.object
    const d = radius

    switch (preset) {
      case 'front': cam.position.set(0, 0, d); break
      case 'back': cam.position.set(0, 0, -d); break
      case 'top': cam.position.set(0, d, 0.001); break
      case 'angle': cam.position.set(d * 0.55, d * 0.42, d * 0.72); break
    }
    controls.target.set(0, 0, 0)
    controls.update()
  }, [preset, radius])

  return (
    <OrbitControls
      ref={ref}
      makeDefault
      enablePan={false}
      minDistance={radius * 0.35}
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
}: {
  front: DeviceFace
  back?: DeviceFace
  selected: Selection
  onSelect: (s: Selection) => void
  preset: ViewPreset
}) {
  const c = chassisSize(front.style)
  const radius = Math.max(c.w, c.d) * 1.5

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

      <Device front={front} back={back} selected={selected} onSelect={onSelect} />

      <ContactShadows
        position={[0, -c.h / 2 - 0.004, 0]}
        opacity={0.55}
        scale={radius * 2}
        blur={2.8}
        far={radius}
        resolution={1024}
      />
      <Environment preset="studio" background={false} environmentIntensity={0.55} />
      <PresetCamera preset={preset} radius={radius} />
    </Canvas>
  )
}

import { useRef, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, RoundedBox, Environment, ContactShadows } from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import type { DeviceFace } from '../../data/devices'
import type { Selection } from '../DevicePanel'
import { chassisFor, chassisSize } from './dimensions'
import { FaceParts } from './Parts'

export type ViewPreset = 'front' | 'back' | 'top' | 'angle'

function Chassis({ front, back, selected, onSelect }: {
  front: DeviceFace
  back?: DeviceFace
  selected: Selection
  onSelect: (s: Selection) => void
}) {
  const spec = chassisFor(front.style)
  const c = chassisSize(front.style)

  return (
    <group>
      <RoundedBox args={[c.w, c.h, c.d]} radius={c.r} smoothness={4} castShadow receiveShadow>
        <meshStandardMaterial
          color={spec.color}
          metalness={spec.metalness}
          roughness={spec.roughness}
        />
      </RoundedBox>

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
      camera={{ fov: 35, near: 0.01, far: 50, position: [radius * 0.55, radius * 0.42, radius * 0.72] }}
      onPointerMissed={() => onSelect(null)}
    >
      <ambientLight intensity={0.45} />
      <directionalLight
        position={[radius, radius * 1.4, radius]}
        intensity={2.2}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-radius, radius * 0.4, -radius * 0.6]} intensity={0.7} />

      <Chassis front={front} back={back} selected={selected} onSelect={onSelect} />

      <ContactShadows
        position={[0, -c.h / 2 - 0.004, 0]}
        opacity={0.45}
        scale={radius * 2}
        blur={2.4}
        far={radius}
      />
      <Environment preset="city" />
      <PresetCamera preset={preset} radius={radius} />
    </Canvas>
  )
}

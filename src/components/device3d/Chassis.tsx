import { RoundedBox } from '@react-three/drei'
import type { DeviceFace } from '../../data/devices'
import { chassisFor, chassisSize } from './dimensions'
import { useBrushedMetal, useVentMask, useSilkscreen } from './materials'
import { CableChassis } from './Cable'
import { ApDisc, RouterAntennas, NicDetails } from './Shapes'

/** Slotted pan-head screw sunk into a rack ear. */
function Screw({ x, y, z, r }: { x: number; y: number; z: number; r: number }) {
  return (
    <group position={[x, y, z]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[r, r, 0.0016, 14]} />
        <meshStandardMaterial color="#6b7079" metalness={1} roughness={0.38} />
      </mesh>
      <mesh position={[0, 0, 0.0009]}>
        <boxGeometry args={[r * 1.5, r * 0.3, 0.0006]} />
        <meshStandardMaterial color="#2a2d33" metalness={0.8} roughness={0.5} />
      </mesh>
    </group>
  )
}

/** Punched vent holes, faked with an alpha-masked plane laid on the lid. */
function Vents({ w, d, y, cols, rows }: { w: number; d: number; y: number; cols: number; rows: number }) {
  const mask = useVentMask(cols, rows)

  return (
    <mesh position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[w, d]} />
      <meshBasicMaterial color="#05070a" transparent alphaMap={mask} depthWrite={false} />
    </mesh>
  )
}

/** Panel lettering, floated a hair off the face so it never z-fights. */
function Silkscreen({ text, w, y, z }: { text: string; w: number; y: number; z: number }) {
  const map = useSilkscreen(text)

  return (
    <mesh position={[0, y, z]}>
      <planeGeometry args={[w, w * 0.094]} />
      <meshBasicMaterial map={map} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  )
}

/** 19" rack unit: brushed body, mounting ears with screws, vented lid. */
function RackChassis({ face }: { face: DeviceFace }) {
  const spec = chassisFor(face.style)
  const c = chassisSize(face.style)
  const normalMap = useBrushedMetal(8)

  const earW = 0.0213
  const earT = 0.0022

  return (
    <group>
      <RoundedBox args={[c.w, c.h, c.d]} radius={c.r} smoothness={4} castShadow receiveShadow>
        <meshStandardMaterial
          color={spec.color}
          metalness={spec.metalness}
          roughness={spec.roughness}
          normalMap={normalMap}
          normalScale={[0.22, 0.22]}
        />
      </RoundedBox>

      {[-1, 1].map((side) => (
        <group key={side} position={[side * (c.w / 2 + earW / 2), 0, c.d / 2 - earT / 2]}>
          <mesh castShadow>
            <boxGeometry args={[earW, c.h, earT]} />
            <meshStandardMaterial color="#2c2f35" metalness={0.9} roughness={0.34} normalMap={normalMap} />
          </mesh>
          <Screw x={0} y={c.h * 0.3} z={earT / 2 + 0.0004} r={0.0022} />
          <Screw x={0} y={-c.h * 0.3} z={earT / 2 + 0.0004} r={0.0022} />
        </group>
      ))}

      <Vents w={c.w * 0.52} d={c.d * 0.6} y={c.h / 2 + 0.0004} cols={44} rows={14} />

      {face.label && <Silkscreen text={face.label} w={c.w * 0.46} y={-c.h * 0.36} z={c.d / 2 + 0.001} />}
    </group>
  )
}

/** Moulded plastic enclosure: softer edges, clearcoat sheen. */
function BoxChassis({ face }: { face: DeviceFace }) {
  const spec = chassisFor(face.style)
  const c = chassisSize(face.style)

  return (
    <group>
      <RoundedBox args={[c.w, c.h, c.d]} radius={c.r} smoothness={5} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={spec.color}
          metalness={spec.metalness}
          roughness={spec.roughness}
          clearcoat={0.55}
          clearcoatRoughness={0.3}
        />
      </RoundedBox>

      {face.label && <Silkscreen text={face.label} w={c.w * 0.62} y={-c.h * 0.38} z={c.d / 2 + 0.001} />}
    </group>
  )
}

/** Bare PCB with a gold edge connector, a controller chip and a heat sink. */
function CardChassis({ face }: { face: DeviceFace }) {
  const spec = chassisFor(face.style)
  const c = chassisSize(face.style)

  return (
    <group>
      <RoundedBox args={[c.w, c.h, c.d]} radius={c.r} smoothness={2} castShadow receiveShadow>
        <meshStandardMaterial color={spec.color} metalness={spec.metalness} roughness={spec.roughness} />
      </RoundedBox>

      <mesh position={[0, -c.h / 2 - 0.004, 0]}>
        <boxGeometry args={[c.w * 0.54, 0.008, c.d * 0.92]} />
        <meshStandardMaterial color="#c9a227" metalness={1} roughness={0.28} />
      </mesh>

      <NicDetails face={face} />
    </group>
  )
}

/** Home router plastic box plus two antennas sprouting from the rear lid. */
function HomeRouterChassis({ face }: { face: DeviceFace }) {
  return (
    <group>
      <BoxChassis face={face} />
      <RouterAntennas face={face} />
    </group>
  )
}

export function Chassis({ face }: { face: DeviceFace }) {
  if (face.style === 'rack-1u') return <RackChassis face={face} />
  if (face.style === 'card') return <CardChassis face={face} />
  if (face.style === 'cable') return <CableChassis face={face} />
  if (face.style === 'ap-ceiling') return <ApDisc face={face} />
  if (face.style === 'rack-home') return <HomeRouterChassis face={face} />
  return <BoxChassis face={face} />
}

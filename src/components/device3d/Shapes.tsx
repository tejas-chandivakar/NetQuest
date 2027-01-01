import type { DeviceFace } from '../../data/devices'
import { chassisFor, chassisSize } from './dimensions'

/**
 * Ceiling AP: a disc with a rounded top and a flat mounting ring. The
 * whole thing needs to read as "puck stuck to the ceiling" from any
 * angle, so the disc sits on a shallow metal mount.
 */
export function ApDisc({ face }: { face: DeviceFace }) {
  const spec = chassisFor(face.style)
  const c = chassisSize(face.style)
  const radius = Math.min(c.w, c.h) / 2
  const skirt = c.d * 0.5
  const dome = c.d * 0.35

  return (
    <group rotation={[Math.PI / 2, 0, 0]}>
      {/* mounting bracket */}
      <mesh position={[0, -skirt / 2 - c.d * 0.1, 0]}>
        <cylinderGeometry args={[radius * 0.35, radius * 0.35, c.d * 0.12, 24]} />
        <meshStandardMaterial color="#6b7079" metalness={0.9} roughness={0.35} />
      </mesh>

      {/* flat skirt */}
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, skirt, 48]} />
        <meshPhysicalMaterial
          color={spec.color}
          roughness={spec.roughness}
          metalness={spec.metalness}
          clearcoat={0.55}
          clearcoatRoughness={0.4}
        />
      </mesh>

      {/* crowned top, scaled sphere so it lines up with the skirt rim */}
      <mesh position={[0, skirt / 2, 0]} scale={[1, dome / radius, 1]} castShadow>
        <sphereGeometry args={[radius, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial
          color={spec.color}
          roughness={spec.roughness}
          metalness={spec.metalness}
          clearcoat={0.55}
          clearcoatRoughness={0.4}
        />
      </mesh>
    </group>
  )
}

/**
 * Two antennas hinged off the back of a home router. A real TP-Link is
 * asymmetric; two reads better than four at this scale and keeps the
 * silhouette recognisable without crowding the ports.
 */
export function RouterAntennas({ face }: { face: DeviceFace }) {
  const c = chassisSize(face.style)
  const base = Math.min(c.w, c.h) * 0.018
  const len = c.h * 0.85
  const hinge = c.d / 2 - c.d * 0.12

  return (
    <group position={[0, c.h / 2, hinge]}>
      {[-c.w * 0.3, c.w * 0.3].map((x, i) => (
        <group key={i} position={[x, 0, 0]} rotation={[-0.25, 0, i === 0 ? -0.1 : 0.1]}>
          <mesh castShadow>
            <cylinderGeometry args={[base * 1.6, base * 1.8, c.h * 0.08, 16]} />
            <meshStandardMaterial color="#1a1a1a" metalness={0.5} roughness={0.5} />
          </mesh>
          <mesh position={[0, len / 2, 0]} castShadow>
            <cylinderGeometry args={[base, base, len, 16]} />
            <meshStandardMaterial color="#141414" metalness={0.3} roughness={0.55} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/** One flat heat-sinked chip on a NIC; the detail sells it as a real board. */
export function NicDetails({ face }: { face: DeviceFace }) {
  const c = chassisSize(face.style)

  return (
    <group position={[c.w * 0.12, c.h * 0.05, c.d / 2 + 0.0008]}>
      {/* controller chip */}
      <mesh castShadow>
        <boxGeometry args={[c.w * 0.18, c.h * 0.26, c.d * 0.35]} />
        <meshStandardMaterial color="#1a1a20" roughness={0.6} />
      </mesh>
      {/* finned heat sink ridges */}
      {Array.from({ length: 5 }, (_, i) => (
        <mesh key={i} position={[(i - 2) * c.w * 0.03, 0, c.d * 0.22]} castShadow>
          <boxGeometry args={[c.w * 0.014, c.h * 0.22, c.d * 0.1]} />
          <meshStandardMaterial color="#8a8d94" metalness={0.95} roughness={0.35} />
        </mesh>
      ))}
    </group>
  )
}

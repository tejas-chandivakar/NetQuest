import { useMemo } from 'react'
import * as THREE from 'three'
import type { DevicePort } from '../../data/devices'

const CAVITY = '#04060a'
const GOLD = '#c9a227'
const SHIELD = '#aeb4bd'
const CONSOLE_TEAL = '#2f7f9e'
const DEPTH = 0.010

/** Rectangle bezel whose hole carries the 8P8C latch notch along the bottom. */
function latchedHole(w: number, h: number, notchW: number, notchH: number) {
  const outer = new THREE.Shape()
  outer.moveTo(-w / 2, -h / 2)
  outer.lineTo(w / 2, -h / 2)
  outer.lineTo(w / 2, h / 2)
  outer.lineTo(-w / 2, h / 2)
  outer.closePath()

  const iw = w * 0.76
  const ih = h * 0.6
  const top = ih / 2
  const bottom = -ih / 2

  const hole = new THREE.Path()
  hole.moveTo(-iw / 2, bottom)
  hole.lineTo(-notchW / 2, bottom)
  hole.lineTo(-notchW / 2, bottom - notchH)
  hole.lineTo(notchW / 2, bottom - notchH)
  hole.lineTo(notchW / 2, bottom)
  hole.lineTo(iw / 2, bottom)
  hole.lineTo(iw / 2, top)
  hole.lineTo(-iw / 2, top)
  hole.closePath()

  outer.holes.push(hole)
  return outer
}

/** Plain rectangular bezel hole, for cages and adapters without a latch. */
function rectHole(w: number, h: number) {
  const outer = new THREE.Shape()
  outer.moveTo(-w / 2, -h / 2)
  outer.lineTo(w / 2, -h / 2)
  outer.lineTo(w / 2, h / 2)
  outer.lineTo(-w / 2, h / 2)
  outer.closePath()

  const iw = w * 0.76
  const ih = h * 0.66
  const hole = new THREE.Path()
  hole.moveTo(-iw / 2, -ih / 2)
  hole.lineTo(iw / 2, -ih / 2)
  hole.lineTo(iw / 2, ih / 2)
  hole.lineTo(-iw / 2, ih / 2)
  hole.closePath()

  outer.holes.push(hole)
  return outer
}

/** Chamfered-corner inlet used by IEC C14 power sockets. */
function chamferedHole(w: number, h: number) {
  const outer = new THREE.Shape()
  outer.moveTo(-w / 2, -h / 2)
  outer.lineTo(w / 2, -h / 2)
  outer.lineTo(w / 2, h / 2)
  outer.lineTo(-w / 2, h / 2)
  outer.closePath()

  const iw = w * 0.74
  const ih = h * 0.62
  const c = iw * 0.16

  const hole = new THREE.Path()
  hole.moveTo(-iw / 2, -ih / 2)
  hole.lineTo(iw / 2, -ih / 2)
  hole.lineTo(iw / 2, ih / 2 - c)
  hole.lineTo(iw / 2 - c, ih / 2)
  hole.lineTo(-iw / 2 + c, ih / 2)
  hole.lineTo(-iw / 2, ih / 2 - c)
  hole.closePath()

  outer.holes.push(hole)
  return outer
}

function Bezel({ shape, color, metalness = 0.8 }: { shape: THREE.Shape; color: string; metalness?: number }) {
  return (
    <mesh position={[0, 0, -DEPTH]}>
      <extrudeGeometry args={[shape, { depth: DEPTH, bevelEnabled: false }]} />
      <meshStandardMaterial color={color} metalness={metalness} roughness={0.38} />
    </mesh>
  )
}

function Cavity({ w, h }: { w: number; h: number }) {
  return (
    <mesh position={[0, 0, -DEPTH * 0.95]}>
      <boxGeometry args={[w * 0.78, h * 0.72, 0.0008]} />
      <meshStandardMaterial color={CAVITY} roughness={1} metalness={0} />
    </mesh>
  )
}

/** 8P8C (and 6P4C) jack: shielded bezel, latch notch, gold contacts. */
function ModularJack({ w, h, pins, shell }: { w: number; h: number; pins: number; shell: string }) {
  const shape = useMemo(() => latchedHole(w, h, w * 0.24, h * 0.18), [w, h])

  const contacts = useMemo(() => {
    const span = w * 0.58
    const step = span / pins
    return Array.from({ length: pins }, (_, i) => (
      <mesh key={i} position={[(i - (pins - 1) / 2) * step, h * 0.1, -DEPTH * 0.5]}>
        <boxGeometry args={[step * 0.4, h * 0.26, 0.0006]} />
        <meshStandardMaterial color={GOLD} metalness={1} roughness={0.25} />
      </mesh>
    ))
  }, [w, h, pins])

  return (
    <group>
      <Cavity w={w} h={h} />
      {contacts}
      <Bezel shape={shape} color={shell} />
    </group>
  )
}

/** SFP cage: metal lip, dark slot, centre rail. */
function SfpCage({ w, h }: { w: number; h: number }) {
  const shape = useMemo(() => rectHole(w, h), [w, h])

  return (
    <group>
      <Cavity w={w} h={h} />
      <mesh position={[0, 0, -DEPTH * 0.45]}>
        <boxGeometry args={[w * 0.66, h * 0.08, 0.0008]} />
        <meshStandardMaterial color={SHIELD} metalness={0.9} roughness={0.4} />
      </mesh>
      <Bezel shape={shape} color={SHIELD} metalness={0.92} />
    </group>
  )
}

/** IEC C14 inlet: chamfered recess with three pins. */
function PowerInlet({ w, h }: { w: number; h: number }) {
  const shape = useMemo(() => chamferedHole(w, h), [w, h])
  const pin = Math.min(w, h) * 0.1

  return (
    <group>
      <Cavity w={w} h={h} />
      {[-w * 0.19, 0, w * 0.19].map((x, i) => (
        <mesh key={i} position={[x, i === 1 ? h * 0.12 : -h * 0.06, -DEPTH * 0.5]}>
          <boxGeometry args={[pin, pin * 1.8, 0.0012]} />
          <meshStandardMaterial color="#d8d8d8" metalness={1} roughness={0.3} />
        </mesh>
      ))}
      <Bezel shape={shape} color="#15171a" metalness={0.25} />
    </group>
  )
}

/** USB-A: rectangular mouth with the plastic tongue along the bottom. */
function UsbPort({ w, h }: { w: number; h: number }) {
  const shape = useMemo(() => rectHole(w, h), [w, h])

  return (
    <group>
      <Cavity w={w} h={h} />
      <mesh position={[0, -h * 0.12, -DEPTH * 0.5]}>
        <boxGeometry args={[w * 0.62, h * 0.3, 0.0012]} />
        <meshStandardMaterial color="#1b2b4a" roughness={0.6} />
      </mesh>
      <Bezel shape={shape} color={SHIELD} metalness={0.9} />
    </group>
  )
}

/** SC/LC fibre adapter: square bezel around a ceramic ferrule. */
function FiberPort({ w, h, boot }: { w: number; h: number; boot: string }) {
  const r = Math.min(w, h) * 0.3
  const shape = useMemo(() => rectHole(w, h), [w, h])

  return (
    <group>
      <Cavity w={w} h={h} />
      <mesh position={[0, 0, -DEPTH * 0.5]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[r, r, 0.004, 24]} />
        <meshStandardMaterial color={boot} roughness={0.5} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0, -DEPTH * 0.3]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[r * 0.4, r * 0.4, 0.004, 20]} />
        <meshStandardMaterial color="#f2f4f7" roughness={0.25} />
      </mesh>
      <Bezel shape={shape} color="#20242a" metalness={0.5} />
    </group>
  )
}

/** F-type coax: threaded barrel with a centre pin. */
function CoaxPort({ w, h }: { w: number; h: number }) {
  const r = Math.min(w, h) * 0.34

  return (
    <group>
      <mesh position={[0, 0, -DEPTH * 0.4]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[r, r, 0.006, 20]} />
        <meshStandardMaterial color={SHIELD} metalness={0.95} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0, -DEPTH * 0.2]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[r * 0.16, r * 0.16, 0.008, 12]} />
        <meshStandardMaterial color={GOLD} metalness={1} roughness={0.2} />
      </mesh>
    </group>
  )
}

/** Hinged antenna stub rising off the panel. */
function AntennaPort({ w }: { w: number }) {
  const r = w * 0.18

  return (
    <group>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[r * 1.5, r * 1.5, 0.005, 16]} />
        <meshStandardMaterial color="#2a2a2a" metalness={0.6} roughness={0.5} />
      </mesh>
      <mesh position={[0, w * 1.6, 0.004]}>
        <cylinderGeometry args={[r, r, w * 3.2, 16]} />
        <meshStandardMaterial color="#1c1c1c" metalness={0.3} roughness={0.6} />
      </mesh>
    </group>
  )
}

export function Connector({ port, w, h }: { port: DevicePort; w: number; h: number }) {
  switch (port.type) {
    case 'rj45':
      return <ModularJack w={w} h={h} pins={8} shell={SHIELD} />
    case 'console':
      return <ModularJack w={w} h={h} pins={8} shell={CONSOLE_TEAL} />
    case 'aux':
      return <ModularJack w={w} h={h} pins={8} shell="#8d9199" />
    case 'rj11':
      return <ModularJack w={w} h={h} pins={6} shell="#d4d7db" />
    case 'sfp':
      return <SfpCage w={w} h={h} />
    case 'power':
      return <PowerInlet w={w} h={h} />
    case 'usb':
      return <UsbPort w={w} h={h} />
    case 'fiber':
      return <FiberPort w={w} h={h} boot="#3b82f6" />
    case 'gpon':
      return <FiberPort w={w} h={h} boot="#f5c542" />
    case 'coax':
      return <CoaxPort w={w} h={h} />
    case 'antenna':
      return <AntennaPort w={w} />
  }
}

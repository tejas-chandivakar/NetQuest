import type { DeviceFace, DevicePort } from '../../data/devices'

/**
 * Real-world millimetres, converted to metres for the scene.
 * Port positions come from the face data; port sizes come from the
 * physical connector spec, so a 19" switch reads at true scale.
 */
const MM = 0.001

export interface ChassisSpec {
  width: number
  height: number
  depth: number
  radius: number
  color: string
  metalness: number
  roughness: number
}

const CHASSIS: Record<DeviceFace['style'], ChassisSpec> = {
  'rack-1u': { width: 482.6, height: 44.45, depth: 250, radius: 2, color: '#24262b', metalness: 0.85, roughness: 0.35 },
  'rack-home': { width: 220, height: 40, depth: 160, radius: 6, color: '#202020', metalness: 0.15, roughness: 0.65 },
  desktop: { width: 200, height: 45, depth: 180, radius: 5, color: '#1a1a1a', metalness: 0.2, roughness: 0.6 },
  ont: { width: 120, height: 30, depth: 90, radius: 5, color: '#f2f2f0', metalness: 0.05, roughness: 0.75 },
  'ap-ceiling': { width: 200, height: 45, depth: 200, radius: 20, color: '#f5f5f5', metalness: 0.05, roughness: 0.7 },
  card: { width: 120, height: 20, depth: 100, radius: 1, color: '#0d3b22', metalness: 0.1, roughness: 0.8 },
  cable: { width: 320, height: 16, depth: 16, radius: 8, color: '#2b6cb0', metalness: 0.1, roughness: 0.7 },
}

/** Physical connector footprint (mm) as seen on the panel. */
const PORT_SIZE: Record<DevicePort['type'], { w: number; h: number }> = {
  rj45: { w: 14.5, h: 13.5 },
  console: { w: 14.5, h: 13.5 },
  rj11: { w: 11, h: 10.5 },
  sfp: { w: 14, h: 9.5 },
  fiber: { w: 12, h: 12 },
  gpon: { w: 12, h: 12 },
  coax: { w: 11, h: 11 },
  usb: { w: 13, h: 6 },
  power: { w: 27, h: 19 },
  antenna: { w: 8, h: 8 },
  aux: { w: 14.5, h: 13.5 },
}

export const PORT_COLOR: Record<DevicePort['type'], string> = {
  rj45: '#c9ccd1',
  console: '#6fd3f5',
  rj11: '#d8d8d8',
  sfp: '#8e9299',
  fiber: '#f5c542',
  gpon: '#f5c542',
  coax: '#b0b4ba',
  usb: '#3a3f47',
  power: '#1c1c1c',
  antenna: '#2a2a2a',
  aux: '#9aa0a6',
}

export function chassisFor(style: DeviceFace['style']): ChassisSpec {
  return CHASSIS[style]
}

/** Scene-unit chassis box for a face. */
export function chassisSize(style: DeviceFace['style']) {
  const c = CHASSIS[style]
  return { w: c.width * MM, h: c.height * MM, d: c.depth * MM, r: c.radius * MM }
}

/**
 * Map a port's face coordinates onto the chassis front plane.
 * The face viewBox is treated as the panel, so x/y stay proportional
 * while the connector keeps its true physical size.
 */
export function portPlacement(face: DeviceFace, port: DevicePort) {
  const c = chassisSize(face.style)
  const pw = port.w ?? 24
  const ph = port.h ?? 20

  const cx = (port.x + pw / 2) / face.width
  const cy = (port.y + ph / 2) / face.height

  const size = PORT_SIZE[port.type]
  return {
    x: (cx - 0.5) * c.w,
    y: (0.5 - cy) * c.h,
    w: size.w * MM,
    h: size.h * MM,
  }
}

/** Map an LED's face coordinates onto the chassis front plane. */
export function ledPlacement(face: DeviceFace, led: { x: number; y: number }) {
  const c = chassisSize(face.style)
  return {
    x: (led.x / face.width - 0.5) * c.w,
    y: (0.5 - led.y / face.height) * c.h,
    r: 1.6 * MM,
  }
}

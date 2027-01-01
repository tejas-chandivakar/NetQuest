import { useEffect, useState } from 'react'

export interface DeviceCapabilities {
  mobile: boolean
  dpr: [number, number]
  shadows: boolean
  shadowMap: number
  environmentIntensity: number
  reducedMotion: boolean
}

function read(): DeviceCapabilities {
  if (typeof window === 'undefined') {
    return { mobile: false, dpr: [1, 2], shadows: true, shadowMap: 2048, environmentIntensity: 0.55, reducedMotion: false }
  }

  const mobile = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  // Shadow maps are the single biggest GPU cost on a mid-range phone, so
  // mobile drops to contact shadows only and a smaller DPR ceiling.
  return mobile
    ? { mobile, dpr: [1, 1.5], shadows: false, shadowMap: 0, environmentIntensity: 0.4, reducedMotion }
    : { mobile, dpr: [1, 2], shadows: true, shadowMap: 2048, environmentIntensity: 0.55, reducedMotion }
}

export function useDeviceCapabilities(): DeviceCapabilities {
  const [caps, setCaps] = useState(read)

  useEffect(() => {
    const mql = window.matchMedia('(pointer: coarse)')
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const refresh = () => setCaps(read())
    mql.addEventListener('change', refresh)
    motion.addEventListener('change', refresh)
    return () => {
      mql.removeEventListener('change', refresh)
      motion.removeEventListener('change', refresh)
    }
  }, [])

  return caps
}

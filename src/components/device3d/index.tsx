import { Component, Suspense, lazy, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { DeviceFace } from '../../data/devices'
import type { Selection } from '../DevicePanel'
import { Device3DView } from '../Device3DView'
import type { ViewPreset } from './DeviceScene'

const DeviceScene = lazy(() => import('./DeviceScene'))

const PRESETS: ViewPreset[] = ['front', 'back', 'top', 'angle']

function webglAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas')
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'))
  } catch {
    return false
  }
}

class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function Loading() {
  return (
    <div className="flex h-full items-center justify-center text-xs uppercase tracking-widest text-[var(--nq-text-mute)]">
      Loading 3D…
    </div>
  )
}

export function DeviceViewer3D({
  front,
  back,
  selected,
  onSelect,
  deviceName,
}: {
  front: DeviceFace
  back?: DeviceFace
  selected: Selection
  onSelect: (s: Selection) => void
  deviceName: string
}) {
  const [preset, setPreset] = useState<ViewPreset>('angle')
  const [exploded, setExploded] = useState(false)
  const supported = useMemo(webglAvailable, [])

  const legacy = (
    <Device3DView front={front} back={back} selected={selected} onSelect={onSelect} deviceName={deviceName} />
  )

  if (!supported) return legacy

  return (
    <div className="space-y-3">
      <div className="nq-panel relative h-[380px] overflow-hidden">
        <SceneBoundary fallback={legacy}>
          <Suspense fallback={<Loading />}>
            <DeviceScene
              front={front}
              back={back}
              selected={selected}
              onSelect={onSelect}
              preset={preset}
              exploded={exploded}
            />
          </Suspense>
        </SceneBoundary>
        <span className="pointer-events-none absolute bottom-2 left-0 right-0 text-center text-[10px] uppercase tracking-widest text-[var(--nq-text-mute)]">
          Drag to rotate · scroll to zoom
        </span>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {PRESETS.map((v) => (
          <button
            key={v}
            onClick={() => setPreset(v)}
            className={`nq-focus rounded-lg border px-3 py-1 text-xs font-bold capitalize transition ${
              preset === v
                ? 'border-[var(--nq-accent)] bg-[var(--nq-accent)] text-white'
                : 'border-[var(--nq-border)] bg-[var(--nq-surface)] text-[var(--nq-text-mute)] hover:text-[var(--nq-text-dim)]'
            }`}
          >
            {v}
          </button>
        ))}

        <button
          onClick={() => setExploded((e) => !e)}
          className={`nq-focus rounded-lg border px-3 py-1 text-xs font-bold transition ${
            exploded
              ? 'border-[var(--nq-accent)] bg-[var(--nq-accent)] text-white'
              : 'border-[var(--nq-border)] bg-[var(--nq-surface)] text-[var(--nq-text-mute)] hover:text-[var(--nq-text-dim)]'
          }`}
        >
          Explode
        </button>
      </div>
    </div>
  )
}

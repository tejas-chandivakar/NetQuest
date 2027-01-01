import { Link, Navigate, useParams } from 'react-router-dom'
import { DEVICES, FAMILIES, deviceById } from '../data/devices'
import { DeviceTabs } from '../components/DeviceTabs'

export default function DevicePage() {
  const { deviceId } = useParams()
  const device = deviceById(deviceId ?? '')
  if (!device) return <Navigate to="/devices" replace />

  const family = FAMILIES.find((f) => f.id === device.family)!
  const idx = DEVICES.findIndex((d) => d.id === device.id)
  const prev = idx > 0 ? DEVICES[idx - 1] : null
  const next = idx < DEVICES.length - 1 ? DEVICES[idx + 1] : null

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 space-y-5">
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <Link to="/devices" className="text-[var(--nq-text-mute)] hover:text-[var(--nq-text-dim)]">
          ← All devices
        </Link>
        <span
          className="nq-chip"
          style={{ borderColor: family.accent, color: family.accent }}
        >
          {family.name}
        </span>
        <span className="nq-mono text-xs text-[var(--nq-text-mute)]">{device.layer}</span>
      </div>

      <header>
        <h1 className="text-3xl font-black tracking-tight">{device.name}</h1>
        <p className="mt-1 text-[var(--nq-text-dim)]">{device.tagline}</p>
      </header>

      <DeviceTabs device={device} />

      <nav className="flex items-center justify-between border-t border-[var(--nq-border)] pt-5 mt-6 text-sm">
        {prev ? (
          <Link
            to={`/devices/${prev.id}`}
            className="flex-1 text-left hover:text-[var(--nq-text)] text-[var(--nq-text-mute)]"
          >
            ← {prev.name}
          </Link>
        ) : (
          <span className="flex-1" />
        )}
        {next ? (
          <Link
            to={`/devices/${next.id}`}
            className="flex-1 text-right hover:text-[var(--nq-text)] text-[var(--nq-text-mute)]"
          >
            {next.name} →
          </Link>
        ) : (
          <span className="flex-1" />
        )}
      </nav>
    </div>
  )
}

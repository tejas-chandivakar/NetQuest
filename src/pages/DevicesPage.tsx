import { Link } from 'react-router-dom'
import { DEVICES, FAMILIES, devicesByFamily } from '../data/devices'

export default function DevicesPage() {
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 space-y-8">
      <header className="text-center space-y-2">
        <h1 className="text-3xl font-black tracking-tight">Device Encyclopedia</h1>
        <p className="text-[var(--nq-text-mute)]">
          Every device in a network, what its ports mean, and what breaks it.
        </p>
      </header>

      {FAMILIES.map((fam) => {
        const devices = devicesByFamily(fam.id)
        if (devices.length === 0) return null
        return (
          <section key={fam.id}>
            <div className="mb-4 flex items-baseline gap-3 border-b-2 pb-2" style={{ borderColor: fam.accent }}>
              <h2 className="text-xl font-bold" style={{ color: fam.accent }}>
                {fam.name}
              </h2>
              <span className="text-sm text-[var(--nq-text-mute)]">{fam.blurb}</span>
              <span className="ml-auto text-xs nq-mono text-[var(--nq-text-mute)]">
                {devices.length} {devices.length === 1 ? 'device' : 'devices'}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {devices.map((d) => (
                <Link
                  key={d.id}
                  to={`/devices/${d.id}`}
                  className="nq-panel p-4 hover:ring-2 ring-[var(--nq-border)] transition-shadow block"
                  style={{ borderLeft: `3px solid ${fam.accent}` }}
                >
                  <h3 className="font-bold text-[var(--nq-text)]">{d.name}</h3>
                  <p className="mt-1 text-sm text-[var(--nq-text-dim)] leading-relaxed">{d.tagline}</p>
                  <div className="mt-3 flex items-center justify-between text-[10px] uppercase tracking-wider">
                    <span className="nq-mono text-[var(--nq-text-mute)]">{d.layer}</span>
                    <span className="font-bold" style={{ color: fam.accent }}>
                      Open →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )
      })}

      <footer className="mt-10 text-center text-xs text-[var(--nq-text-mute)]">
        {DEVICES.length} devices catalogued — more coming.
      </footer>
    </div>
  )
}

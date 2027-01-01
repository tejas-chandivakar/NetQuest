import { useState } from 'react'
import type { DeviceInfo } from '../data/devices'
import type { Selection } from './DevicePanel'
import { AnatomyView } from './DevicePanel'
import { DeviceViewer3D } from './device3d'
import { DEVICE_DEMOS } from './deviceDemos'

type Tab = 'identity' | 'anatomy' | 'thinks' | 'used' | 'problems' | 'checks'

const TABS: Array<{ id: Tab; label: string }> = [
  { id: 'identity', label: 'Identity' },
  { id: 'anatomy', label: 'Anatomy' },
  { id: 'thinks', label: 'How it thinks' },
  { id: 'used', label: 'Where it is used' },
  { id: 'problems', label: 'Break & fix' },
  { id: 'checks', label: 'Check' },
]

function IdentityTab({ d }: { d: DeviceInfo }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="nq-panel p-5">
        <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--nq-text-mute)]">What it is</h4>
        <p className="mt-2 text-[var(--nq-text-dim)] leading-relaxed">{d.identity.what}</p>
      </div>
      <div className="nq-panel p-5">
        <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--nq-text-mute)]">Where it sits</h4>
        <ul className="mt-2 space-y-1.5">
          {d.identity.where.map((w, i) => (
            <li key={i} className="flex gap-2 text-sm text-[var(--nq-text-dim)]">
              <span className="text-[var(--nq-accent)]">▸</span>
              <span>{w}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="nq-panel p-5 md:col-span-2">
        <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--nq-text-mute)]">Standards</h4>
        <div className="mt-2 flex flex-wrap gap-2">
          {d.identity.standards.map((s, i) => (
            <span
              key={i}
              className="nq-mono rounded-full border border-[var(--nq-border)] bg-[var(--nq-surface)] px-3 py-1 text-xs"
            >
              {s}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

function AnatomyTab({ d }: { d: DeviceInfo }) {
  const [mode, setMode] = useState<'2d' | '3d'>('3d')
  const [selected, setSelected] = useState<Selection>(null)

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <div className="inline-flex rounded-lg border border-[var(--nq-border)] overflow-hidden">
          {(['3d', '2d'] as const).map(m => (
            <button key={m} onClick={() => setMode(m)}
              className={`nq-focus px-3 py-1 text-xs font-bold uppercase transition ${
                mode === m
                  ? 'bg-[var(--nq-accent)] text-white'
                  : 'bg-[var(--nq-surface)] text-[var(--nq-text-mute)] hover:text-[var(--nq-text-dim)]'
              }`}>
              {m}
            </button>
          ))}
        </div>
      </div>

      {mode === '3d' ? (
        <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-4">
          <DeviceViewer3D
            front={d.front}
            back={d.back}
            selected={selected}
            onSelect={setSelected}
            deviceName={d.name}
          />
          <div className="nq-panel p-5 h-fit lg:sticky lg:top-24">
            <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--nq-text-mute)]">
              {selected?.kind === 'port' ? 'Port' : selected?.kind === 'led' ? 'LED' : 'Inspect'}
            </h4>
            {selected?.kind === 'port' && (
              <dl className="mt-3 space-y-3 text-sm">
                <div>
                  <dt className="text-[10px] uppercase tracking-wider text-[var(--nq-text-mute)]">Label</dt>
                  <dd className="font-bold">{selected.port.label}</dd>
                </div>
                <div>
                  <dt className="text-[10px] uppercase tracking-wider text-[var(--nq-text-mute)]">Type</dt>
                  <dd className="nq-mono text-xs uppercase">{selected.port.type}</dd>
                </div>
                {selected.port.speed && (
                  <div>
                    <dt className="text-[10px] uppercase tracking-wider text-[var(--nq-text-mute)]">Speed</dt>
                    <dd className="nq-mono text-xs">{selected.port.speed}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-[10px] uppercase tracking-wider text-[var(--nq-text-mute)]">Purpose</dt>
                  <dd className="text-[var(--nq-text-dim)] leading-relaxed">{selected.port.purpose}</dd>
                </div>
                {selected.port.tip && (
                  <div className="rounded-lg border border-[var(--nq-warn)] bg-[color-mix(in_srgb,var(--nq-warn)_10%,transparent)] p-3">
                    <dt className="text-[10px] uppercase tracking-wider text-[var(--nq-warn)] font-bold">Watch out</dt>
                    <dd className="mt-1 text-[var(--nq-text-dim)] leading-relaxed">{selected.port.tip}</dd>
                  </div>
                )}
              </dl>
            )}
            {selected?.kind === 'led' && (
              <div className="mt-3 text-sm">
                <p className="font-bold">{selected.led.label}</p>
                <ul className="mt-3 space-y-1.5">
                  {selected.led.meanings.map((m, i) => (
                    <li key={i} className="flex gap-2 text-[var(--nq-text-dim)] leading-relaxed">
                      <span className="text-[var(--nq-ok)]">•</span>
                      <span>{m}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {!selected && (
              <p className="mt-3 text-sm text-[var(--nq-text-mute)] leading-relaxed">
                Rotate the device and click any port or LED to inspect it.
              </p>
            )}
          </div>
        </div>
      ) : (
        <AnatomyView front={d.front} back={d.back} />
      )}
    </div>
  )
}

function ThinksTab({ d }: { d: DeviceInfo }) {
  const Demo = DEVICE_DEMOS[d.id]
  return (
    <div className="space-y-4">
      {Demo && <Demo />}
      <div className="nq-panel p-5">
        <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--nq-text-mute)]">
          {d.decision.title}
        </h4>
        <ol className="mt-4 space-y-4">
          {d.decision.steps.map((s, i) => (
            <li key={i} className="flex gap-4">
              <span
                className="shrink-0 flex h-8 w-8 items-center justify-center rounded-full font-bold text-sm"
                style={{
                  background: 'color-mix(in srgb, var(--nq-accent) 15%, transparent)',
                  color: 'var(--nq-accent)',
                }}
              >
                {i + 1}
              </span>
              <div className="flex-1">
                <p className="font-semibold text-[var(--nq-text)]">{s.when}</p>
                <p className="mt-1 text-sm text-[var(--nq-text-dim)] leading-relaxed">{s.does}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}

function UsedTab({ d }: { d: DeviceInfo }) {
  return (
    <div className="space-y-3">
      {d.examples.map((ex, i) => (
        <div key={i} className="nq-panel p-5">
          <h4 className="font-bold text-[var(--nq-text)]">{ex.scenario}</h4>
          <p className="mt-1 text-sm text-[var(--nq-text-dim)] leading-relaxed">{ex.detail}</p>
        </div>
      ))}
    </div>
  )
}

function ProblemsTab({ d }: { d: DeviceInfo }) {
  return (
    <div className="space-y-3">
      {d.problems.map((p, i) => (
        <div key={i} className="nq-panel p-5">
          <div className="flex items-start gap-3">
            <span className="text-xl" style={{ color: 'var(--nq-warn)' }}>⚠</span>
            <div className="flex-1">
              <h4 className="font-bold text-[var(--nq-warn)]">{p.symptom}</h4>
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-[var(--nq-text-mute)]">Cause</p>
                  <p className="mt-1 text-[var(--nq-text-dim)]">{p.cause}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-[var(--nq-ok)]">Fix</p>
                  <p className="mt-1 text-[var(--nq-text-dim)]">{p.fix}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

function ChecksTab({ d }: { d: DeviceInfo }) {
  return (
    <div className="space-y-4">
      {d.checks.map((c, i) => (
        <CheckQuestion key={i} check={c} index={i} />
      ))}
    </div>
  )
}

function CheckQuestion({ check, index }: { check: DeviceInfo['checks'][number]; index: number }) {
  const [picked, setPicked] = useState<number | null>(null)
  return (
    <div className="nq-panel p-5">
      <h4 className="font-bold">
        Q{index + 1}. {check.q}
      </h4>
      <div className="mt-3 space-y-2">
        {check.options.map((opt, i) => {
          const chosen = picked === i
          const isRight = i === check.answer
          const show = picked !== null
          return (
            <button
              key={i}
              onClick={() => setPicked(i)}
              disabled={picked !== null}
              className="nq-focus w-full text-left rounded-lg border-2 px-4 py-2.5 text-sm transition"
              style={{
                borderColor: show && isRight ? 'var(--nq-ok)' : chosen ? 'var(--nq-err)' : 'var(--nq-border)',
                background:
                  show && isRight
                    ? 'color-mix(in srgb, var(--nq-ok) 10%, transparent)'
                    : chosen
                      ? 'color-mix(in srgb, var(--nq-err) 10%, transparent)'
                      : 'transparent',
                cursor: picked === null ? 'pointer' : 'default',
              }}
            >
              <span className="nq-mono text-xs text-[var(--nq-text-mute)] mr-2">
                {String.fromCharCode(65 + i)}.
              </span>
              {opt}
            </button>
          )
        })}
      </div>
      {picked !== null && (
        <p className="mt-3 text-sm text-[var(--nq-text-dim)] leading-relaxed">
          <span className="font-bold text-[var(--nq-accent)]">Why:</span> {check.explain}
        </p>
      )}
    </div>
  )
}

export function DeviceTabs({ device }: { device: DeviceInfo }) {
  const [tab, setTab] = useState<Tab>('identity')

  return (
    <div>
      <div className="flex flex-wrap gap-1 border-b border-[var(--nq-border)] mb-5">
        {TABS.map((tDef) => {
          const active = tab === tDef.id
          return (
            <button
              key={tDef.id}
              onClick={() => setTab(tDef.id)}
              className={`nq-focus px-4 py-2.5 text-sm font-semibold transition border-b-2 ${
                active
                  ? 'text-[var(--nq-text)]'
                  : 'border-transparent text-[var(--nq-text-mute)] hover:text-[var(--nq-text-dim)]'
              }`}
              style={{ borderBottomColor: active ? 'var(--nq-accent)' : 'transparent' }}
            >
              {tDef.label}
            </button>
          )
        })}
      </div>

      {tab === 'identity' && <IdentityTab d={device} />}
      {tab === 'anatomy' && <AnatomyTab d={device} />}
      {tab === 'thinks' && <ThinksTab d={device} />}
      {tab === 'used' && <UsedTab d={device} />}
      {tab === 'problems' && <ProblemsTab d={device} />}
      {tab === 'checks' && <ChecksTab d={device} />}
    </div>
  )
}

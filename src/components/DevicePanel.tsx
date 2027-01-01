import { useState } from 'react'
import type { DeviceFace, DevicePort, DeviceLed } from '../data/devices'

/**
 * SVG renderer for a device's front or back panel.
 * Click a port or LED to see its details in the side panel.
 */

const PORT_FILL: Record<DevicePort['type'], string> = {
  rj45: '#1a1a1a',
  fiber: '#ff9900',
  console: '#0a6eb4',
  usb: '#444',
  power: '#222',
  sfp: '#2a2a2a',
  rj11: '#888',
  coax: '#555',
  antenna: '#333',
  gpon: '#2a9d8f',
  aux: '#666',
}

const PORT_STROKE: Record<DevicePort['type'], string> = {
  rj45: '#eee',
  fiber: '#fff',
  console: '#cfe',
  usb: '#ccc',
  power: '#ffd',
  sfp: '#ddd',
  rj11: '#fff',
  coax: '#fff',
  antenna: '#fff',
  gpon: '#fff',
  aux: '#fff',
}

function PortShape({
  port,
  selected,
  onClick,
}: {
  port: DevicePort
  selected: boolean
  onClick: () => void
}) {
  const w = port.w ?? 24
  const h = port.h ?? 20
  const fill = PORT_FILL[port.type]
  const stroke = selected ? 'var(--nq-accent)' : PORT_STROKE[port.type]
  const rx = port.type === 'fiber' || port.type === 'gpon' ? 10 : 2
  return (
    <g
      onClick={onClick}
      style={{ cursor: 'pointer' }}
      transform={`translate(${port.x}, ${port.y})`}
    >
      <rect
        x={0}
        y={0}
        width={w}
        height={h}
        rx={rx}
        fill={fill}
        stroke={stroke}
        strokeWidth={selected ? 2.5 : 1}
      />
      {port.type === 'rj45' && (
        <>
          <rect x={4} y={h - 5} width={w - 8} height={3} fill="#666" />
          <rect x={w / 2 - 4} y={h - 8} width={8} height={3} fill="#555" />
        </>
      )}
      {port.type === 'sfp' && (
        <rect x={3} y={3} width={w - 6} height={h - 6} fill="#111" stroke="#666" />
      )}
      {port.type === 'fiber' && <circle cx={w / 2} cy={h / 2} r={3} fill="#fff" />}
      {port.type === 'gpon' && <circle cx={w / 2} cy={h / 2} r={3} fill="#fff" />}
      {port.type === 'power' && <text x={w / 2} y={h / 2 + 4} textAnchor="middle" fill="#ff0" fontSize={12} fontWeight="bold">⏻</text>}
      {port.type === 'console' && <text x={w / 2} y={h / 2 + 3} textAnchor="middle" fill="#cfe" fontSize={8} fontWeight="bold">CON</text>}
      {port.type === 'usb' && <text x={w / 2} y={h / 2 + 3} textAnchor="middle" fill="#fff" fontSize={8} fontWeight="bold">USB</text>}
      {selected && (
        <rect
          x={-3}
          y={-3}
          width={w + 6}
          height={h + 6}
          rx={rx + 2}
          fill="none"
          stroke="var(--nq-accent)"
          strokeWidth={2}
          strokeDasharray="4 2"
        />
      )}
    </g>
  )
}

function LedShape({
  led,
  selected,
  onClick,
}: {
  led: DeviceLed
  selected: boolean
  onClick: () => void
}) {
  return (
    <g onClick={onClick} style={{ cursor: 'pointer' }} transform={`translate(${led.x}, ${led.y})`}>
      <circle
        cx={0}
        cy={0}
        r={selected ? 7 : 5}
        fill="var(--nq-ok)"
        stroke={selected ? 'var(--nq-accent)' : '#fff'}
        strokeWidth={selected ? 2 : 1}
      />
      <text x={0} y={18} textAnchor="middle" fontSize={9} fill="#ddd">
        {led.label}
      </text>
    </g>
  )
}

export type Selection =
  | { kind: 'port'; port: DevicePort }
  | { kind: 'led'; led: DeviceLed }
  | null

export function DevicePanel({
  face,
  selected,
  onSelect,
}: {
  face: DeviceFace
  selected: Selection
  onSelect: (sel: Selection) => void
}) {
  const bg =
    face.style === 'cable'
      ? 'transparent'
      : face.style === 'ap-ceiling'
        ? '#f5f5f5'
        : face.style === 'ont'
          ? '#ffffff'
          : face.style === 'rack-home'
            ? '#202020'
            : face.style === 'card'
              ? '#0d1117'
              : '#1a1a1a'

  const stroke = face.accent ?? 'var(--nq-border)'

  return (
    <div className="nq-panel p-3">
      <svg
        viewBox={`0 0 ${face.width} ${face.height}`}
        width="100%"
        style={{ maxWidth: face.width, display: 'block', margin: '0 auto' }}
      >
        {/* chassis */}
        {face.style === 'cable' ? (
          <>
            <line x1={60} y1={face.height / 2} x2={face.width - 60} y2={face.height / 2} stroke={stroke} strokeWidth={4} />
            <line x1={60} y1={face.height / 2} x2={face.width - 60} y2={face.height / 2} stroke="#fff" strokeWidth={1} strokeDasharray="6 4" opacity={0.3} />
          </>
        ) : face.style === 'ap-ceiling' ? (
          <circle cx={face.width / 2} cy={face.height / 2} r={Math.min(face.width, face.height) / 2 - 10} fill={bg} stroke={stroke} strokeWidth={2} />
        ) : (
          <rect
            x={2}
            y={2}
            width={face.width - 4}
            height={face.height - 4}
            rx={face.style === 'rack-home' || face.style === 'ont' ? 14 : 4}
            fill={bg}
            stroke={stroke}
            strokeWidth={2}
          />
        )}

        {/* ports */}
        {face.ports.map((p) => (
          <PortShape
            key={p.id}
            port={p}
            selected={selected?.kind === 'port' && selected.port.id === p.id}
            onClick={() => onSelect({ kind: 'port', port: p })}
          />
        ))}
        {/* LEDs */}
        {face.leds.map((l) => (
          <LedShape
            key={l.id}
            led={l}
            selected={selected?.kind === 'led' && selected.led.id === l.id}
            onClick={() => onSelect({ kind: 'led', led: l })}
          />
        ))}
      </svg>

      {face.label && (
        <p className="mt-2 text-center text-xs text-[var(--nq-text-mute)]">{face.label}</p>
      )}
    </div>
  )
}

export function AnatomyView({ front, back }: { front: DeviceFace; back?: DeviceFace }) {
  const [selected, setSelected] = useState<Selection>(null)

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-4">
      <div className="space-y-3">
        <div>
          <h4 className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-[var(--nq-text-mute)]">
            Front
          </h4>
          <DevicePanel face={front} selected={selected} onSelect={setSelected} />
        </div>
        {back && (
          <div>
            <h4 className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-[var(--nq-text-mute)]">
              Back
            </h4>
            <DevicePanel face={back} selected={selected} onSelect={setSelected} />
          </div>
        )}
      </div>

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
            Click any port or LED to see its details — what it is for, what speed, and the mistakes people make with it.
          </p>
        )}
      </div>
    </div>
  )
}

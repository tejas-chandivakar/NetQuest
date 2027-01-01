import { useState, useCallback } from 'react'

interface ConnEntry {
  id: number
  src: string
  dst: string
  proto: string
  state: 'ESTABLISHED' | 'SYN_SENT' | 'DENIED'
  direction: 'out' | 'in'
  age: number
}

const SCENARIOS: Array<{ label: string; desc: string; packets: Array<{ src: string; dst: string; proto: string; dir: 'out' | 'in'; allowed: boolean; reason: string }> }> = [
  {
    label: 'Outbound HTTP',
    desc: 'Your PC browses a website',
    packets: [
      { src: '10.0.1.42:49821', dst: '93.184.216.34:443', proto: 'TCP SYN', dir: 'out', allowed: true, reason: 'Outbound traffic is allowed — firewall creates a state entry' },
      { src: '93.184.216.34:443', dst: '10.0.1.42:49821', proto: 'TCP SYN-ACK', dir: 'in', allowed: true, reason: 'Return traffic matches state entry (src/dst/port reversed) — allowed' },
      { src: '10.0.1.42:49821', dst: '93.184.216.34:443', proto: 'TCP ACK + TLS', dir: 'out', allowed: true, reason: 'Connection now ESTABLISHED — bidirectional data flows' },
    ],
  },
  {
    label: 'Inbound attack',
    desc: 'Hacker tries to connect to your PC',
    packets: [
      { src: '185.42.99.7:12345', dst: '10.0.1.42:3389', proto: 'TCP SYN', dir: 'in', allowed: false, reason: 'No matching state entry and no inbound rule — DENIED' },
      { src: '185.42.99.7:12345', dst: '10.0.1.42:22', proto: 'TCP SYN', dir: 'in', allowed: false, reason: 'SSH port 22 also blocked — no state, no rule' },
    ],
  },
  {
    label: 'DNS then reply',
    desc: 'DNS query goes out, reply comes back',
    packets: [
      { src: '10.0.1.42:53421', dst: '8.8.8.8:53', proto: 'UDP', dir: 'out', allowed: true, reason: 'Outbound UDP allowed — state entry created with short timeout (30 s)' },
      { src: '8.8.8.8:53', dst: '10.0.1.42:53421', proto: 'UDP', dir: 'in', allowed: true, reason: 'Return matches state entry — DNS response allowed' },
    ],
  },
]

let nextId = 1

export function FirewallSim() {
  const [stateTable, setStateTable] = useState<ConnEntry[]>([])
  const [activeScenario, setActiveScenario] = useState<number | null>(null)
  const [step, setStep] = useState(0)
  const [log, setLog] = useState<string[]>([])
  const [processing, setProcessing] = useState(false)

  const startScenario = useCallback((idx: number) => {
    setActiveScenario(idx)
    setStep(0)
    setStateTable([])
    setLog([`--- ${SCENARIOS[idx].label}: ${SCENARIOS[idx].desc} ---`])
    setProcessing(false)
  }, [])

  const nextPacket = useCallback(() => {
    if (activeScenario === null) return
    const scenario = SCENARIOS[activeScenario]
    if (step >= scenario.packets.length) return
    setProcessing(true)

    const pkt = scenario.packets[step]
    setLog(prev => [...prev, `${pkt.dir === 'out' ? '→' : '←'} ${pkt.proto} ${pkt.src} → ${pkt.dst}`])

    setTimeout(() => {
      if (pkt.allowed && pkt.dir === 'out') {
        const entry: ConnEntry = {
          id: nextId++,
          src: pkt.src,
          dst: pkt.dst,
          proto: pkt.proto.split(' ')[0],
          state: pkt.proto.includes('SYN') ? 'SYN_SENT' : 'ESTABLISHED',
          direction: 'out',
          age: 0,
        }
        setStateTable(prev => [...prev, entry])
      } else if (pkt.allowed && pkt.dir === 'in') {
        setStateTable(prev =>
          prev.map(e => ({
            ...e,
            state: 'ESTABLISHED' as const,
          }))
        )
      }
      setLog(prev => [
        ...prev,
        `${pkt.allowed ? '✅' : '🚫'} ${pkt.reason}`,
      ])
      if (!pkt.allowed) {
        setStateTable(prev => [
          ...prev,
          {
            id: nextId++,
            src: pkt.src,
            dst: pkt.dst,
            proto: pkt.proto.split(' ')[0],
            state: 'DENIED',
            direction: pkt.dir,
            age: 0,
          },
        ])
      }
      setStep(s => s + 1)
      setProcessing(false)
    }, 800)
  }, [activeScenario, step])

  const done = activeScenario !== null && step >= SCENARIOS[activeScenario].packets.length

  return (
    <div className="space-y-4">
      <div className="nq-panel p-4">
        <p className="text-xs uppercase tracking-widest text-[var(--nq-text-mute)] mb-3">Stateful Packet Inspection</p>

        <svg viewBox="0 0 400 120" className="w-full max-w-md mx-auto" style={{ fontFamily: 'var(--font-mono, monospace)' }}>
          {/* Internet */}
          <rect x="10" y="30" width="80" height="50" rx="6" fill="var(--nq-bg)" stroke="var(--nq-err)" strokeWidth="1.5" />
          <text x="50" y="50" textAnchor="middle" fontSize="8" fill="var(--nq-err)" fontWeight="bold">INTERNET</text>
          <text x="50" y="65" textAnchor="middle" fontSize="7" fill="var(--nq-text-mute)">Untrusted</text>

          {/* Firewall */}
          <rect x="140" y="20" width="120" height="70" rx="8" fill="var(--nq-surface)" stroke="var(--nq-warn)" strokeWidth="2" />
          <text x="200" y="42" textAnchor="middle" fontSize="9" fill="var(--nq-warn)" fontWeight="bold">FIREWALL</text>
          <text x="200" y="56" textAnchor="middle" fontSize="7" fill="var(--nq-text-mute)">State table</text>
          <text x="200" y="72" textAnchor="middle" fontSize="7" fill="var(--nq-text-mute)">
            {stateTable.filter(e => e.state !== 'DENIED').length} active
          </text>
          <text x="200" y="82" textAnchor="middle" fontSize="7" fill="var(--nq-err)">
            {stateTable.filter(e => e.state === 'DENIED').length} denied
          </text>

          {/* LAN */}
          <rect x="310" y="30" width="80" height="50" rx="6" fill="var(--nq-bg)" stroke="var(--nq-ok)" strokeWidth="1.5" />
          <text x="350" y="50" textAnchor="middle" fontSize="8" fill="var(--nq-ok)" fontWeight="bold">LAN</text>
          <text x="350" y="65" textAnchor="middle" fontSize="7" fill="var(--nq-text-mute)">Trusted</text>

          {/* Arrows */}
          <line x1="90" y1="55" x2="140" y2="55" stroke="var(--nq-border)" strokeWidth="1.5" markerEnd="url(#fw-arrow)" />
          <line x1="260" y1="55" x2="310" y2="55" stroke="var(--nq-border)" strokeWidth="1.5" markerEnd="url(#fw-arrow)" />

          <defs>
            <marker id="fw-arrow" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="var(--nq-border)" />
            </marker>
          </defs>
        </svg>
      </div>

      {/* Scenario picker */}
      <div className="flex gap-2 flex-wrap">
        {SCENARIOS.map((s, i) => (
          <button key={i} onClick={() => startScenario(i)}
            className={`nq-focus rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
              activeScenario === i
                ? 'border-[var(--nq-accent)] text-[var(--nq-accent)] bg-[color-mix(in_srgb,var(--nq-accent)_8%,transparent)]'
                : 'border-[var(--nq-border)] text-[var(--nq-text-mute)] bg-[var(--nq-surface)] hover:border-[var(--nq-text-dim)]'
            }`}>
            {s.label}
          </button>
        ))}
      </div>

      {activeScenario !== null && (
        <div className="flex justify-center">
          <button onClick={nextPacket} disabled={done || processing}
            className="nq-focus rounded-lg border border-[var(--nq-accent)] bg-[var(--nq-surface)] px-4 py-2 text-sm font-bold text-[var(--nq-accent)] hover:bg-[var(--nq-accent)] hover:text-white transition disabled:opacity-40">
            {done ? 'Scenario complete' : processing ? 'Processing...' : `Send packet ${step + 1}`}
          </button>
        </div>
      )}

      {/* State table */}
      {stateTable.length > 0 && (
        <div className="nq-panel p-4">
          <h4 className="text-xs uppercase tracking-widest text-[var(--nq-text-mute)] mb-2">Connection state table</h4>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="text-[var(--nq-text-mute)]">
                  <th className="px-2 py-1 text-left">Proto</th>
                  <th className="px-2 py-1 text-left">Source</th>
                  <th className="px-2 py-1 text-left">Destination</th>
                  <th className="px-2 py-1 text-left">State</th>
                </tr>
              </thead>
              <tbody>
                {stateTable.map(e => (
                  <tr key={e.id} className="border-t border-[var(--nq-border)]">
                    <td className="px-2 py-1 nq-mono">{e.proto}</td>
                    <td className="px-2 py-1 nq-mono">{e.src}</td>
                    <td className="px-2 py-1 nq-mono">{e.dst}</td>
                    <td className="px-2 py-1">
                      <span className={`font-bold ${
                        e.state === 'ESTABLISHED' ? 'text-[var(--nq-ok)]'
                        : e.state === 'DENIED' ? 'text-[var(--nq-err)]'
                        : 'text-[var(--nq-warn)]'
                      }`}>
                        {e.state}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Log */}
      {log.length > 0 && (
        <div className="nq-panel p-4">
          <h4 className="text-xs uppercase tracking-widest text-[var(--nq-text-mute)] mb-2">Packet log</h4>
          <div className="space-y-1 max-h-48 overflow-y-auto">
            {log.map((l, i) => (
              <p key={i} className="text-sm text-[var(--nq-text-dim)] nq-mono">{l}</p>
            ))}
          </div>
        </div>
      )}

      <div className="nq-panel p-4 text-sm text-[var(--nq-text-dim)] leading-relaxed">
        <p><strong className="text-[var(--nq-text)]">Key insight:</strong> A stateful firewall remembers outbound connections. When a reply comes back, it checks the state table — if it matches an existing session, it is allowed. Unsolicited inbound traffic with no state entry is dropped. This is why you can browse the web but hackers cannot reach into your network.</p>
      </div>
    </div>
  )
}

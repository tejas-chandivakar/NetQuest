import { useState, useCallback } from 'react'

type Layer = 'router' | 'switch' | 'ap' | 'nat'

const LAYERS: Array<{ id: Layer; label: string; color: string; desc: string; detail: string }> = [
  {
    id: 'router',
    label: 'Router',
    color: 'var(--nq-ok)',
    desc: 'Routes packets between WAN (internet) and LAN (your devices)',
    detail: 'The routing engine has two interfaces: WAN (gets a public IP from ISP via DHCP) and LAN (172.16.0.1). It runs a tiny routing table with a default route pointing to the ISP gateway.',
  },
  {
    id: 'nat',
    label: 'NAT / Firewall',
    color: 'var(--nq-warn)',
    desc: 'Translates private IPs to public IP, blocks unsolicited inbound',
    detail: 'PAT (Port Address Translation) maps many private IPs to one public IP by rewriting source ports. The state table tracks which internal device made each outbound connection so replies reach the right PC.',
  },
  {
    id: 'switch',
    label: 'Switch (4-port)',
    color: 'var(--nq-ccna)',
    desc: 'Connects wired devices via LAN 1-4 ports',
    detail: 'An internal Layer 2 switch with a small MAC table. All four LAN ports share the same broadcast domain. Traffic between two wired devices never touches the router chip — the switch handles it locally.',
  },
  {
    id: 'ap',
    label: 'Access Point',
    color: 'var(--nq-beginner)',
    desc: 'Broadcasts Wi-Fi (2.4 GHz + 5 GHz SSIDs)',
    detail: 'The radio bridges wireless clients to the internal switch, so Wi-Fi devices are on the same LAN as wired ones. WPA2/3 encrypts the air, but once frames reach the switch they are plain Ethernet.',
  },
]

export function HomeRouterSim() {
  const [opened, setOpened] = useState(false)
  const [activeLayer, setActiveLayer] = useState<Layer | null>(null)
  const [log, setLog] = useState<string[]>([])
  const [tracePhase, setTracePhase] = useState<number>(-1)

  const openBox = useCallback(() => {
    setOpened(true)
    setLog(['Opened the home router — revealing 4 chips inside:',
      '1. Router chip (Layer 3)', '2. NAT/Firewall engine', '3. Switch chip (Layer 2)', '4. Wi-Fi radio (AP)'])
  }, [])

  const tracePacket = useCallback(() => {
    setActiveLayer(null)
    setTracePhase(0)
    setLog(prev => [...prev, '', '--- Tracing: Phone opens google.com ---'])

    const steps = [
      { layer: 'ap' as Layer, msg: 'Phone sends frame over Wi-Fi → AP decrypts and bridges to internal switch' },
      { layer: 'switch' as Layer, msg: 'Switch forwards frame to router chip (learned MAC on internal port)' },
      { layer: 'nat' as Layer, msg: 'NAT rewrites source: 172.16.0.42:54321 → 49.36.xx.yy:10042 (public IP + mapped port)' },
      { layer: 'router' as Layer, msg: 'Router sends packet out WAN interface toward default gateway (ISP)' },
    ]

    steps.forEach((step, i) => {
      setTimeout(() => {
        setTracePhase(i)
        setActiveLayer(step.layer)
        setLog(prev => [...prev, `Step ${i + 1}: ${step.msg}`])
        if (i === steps.length - 1) {
          setTimeout(() => {
            setLog(prev => [...prev, 'Reply comes back the reverse path — NAT looks up the mapping and sends it to the phone.'])
            setTracePhase(-1)
          }, 1500)
        }
      }, (i + 1) * 1400)
    })
  }, [])

  return (
    <div className="space-y-4">
      <div className="nq-panel p-4">
        <p className="text-xs uppercase tracking-widest text-[var(--nq-text-mute)] mb-3">
          Home router = 4 devices in 1 box
        </p>

        {!opened ? (
          <div className="text-center py-8">
            <svg viewBox="0 0 200 100" className="w-40 mx-auto mb-4">
              <rect x="20" y="20" width="160" height="60" rx="10"
                fill="var(--nq-surface)" stroke="var(--nq-border)" strokeWidth="2" />
              <text x="100" y="48" textAnchor="middle" fontSize="10" fill="var(--nq-text-dim)" fontWeight="bold">
                Home Router
              </text>
              <text x="100" y="64" textAnchor="middle" fontSize="7" fill="var(--nq-text-mute)">
                What is inside?
              </text>
            </svg>
            <button onClick={openBox}
              className="nq-focus rounded-lg border-2 border-[var(--nq-accent)] bg-[var(--nq-surface)] px-5 py-2.5 text-sm font-bold text-[var(--nq-accent)] hover:bg-[var(--nq-accent)] hover:text-white transition">
              Open the box
            </button>
          </div>
        ) : (
          <div>
            {/* Exploded view */}
            <svg viewBox="0 0 400 220" className="w-full max-w-lg mx-auto" style={{ fontFamily: 'var(--font-mono, monospace)' }}>
              {/* Outer shell */}
              <rect x="30" y="10" width="340" height="200" rx="10"
                fill="none" stroke="var(--nq-border)" strokeWidth="1" strokeDasharray="6 3" />
              <text x="200" y="28" textAnchor="middle" fontSize="8" fill="var(--nq-text-mute)">HOME ROUTER (inside)</text>

              {/* WAN input */}
              <rect x="0" y="90" width="30" height="30" rx="3" fill="var(--nq-bg)" stroke="var(--nq-err)" strokeWidth="1" />
              <text x="15" y="108" textAnchor="middle" fontSize="6" fill="var(--nq-err)">WAN</text>

              {/* Layers as stacked chips */}
              {LAYERS.map((layer, i) => {
                const y = 40 + i * 42
                const isActive = activeLayer === layer.id
                const isTraced = tracePhase >= 0 && LAYERS.findIndex(l => l.id === layer.id) <= tracePhase
                return (
                  <g key={layer.id}
                    onClick={() => { setActiveLayer(layer.id); setTracePhase(-1) }}
                    className="cursor-pointer">
                    <rect x="60" y={y} width="270" height="34" rx="5"
                      fill={isActive ? `color-mix(in srgb, ${layer.color} 12%, transparent)` : 'var(--nq-bg)'}
                      stroke={isActive ? layer.color : 'var(--nq-border)'}
                      strokeWidth={isActive ? 2 : 1} />
                    <text x="80" y={y + 14} fontSize="9" fill={layer.color} fontWeight="bold">{layer.label}</text>
                    <text x="80" y={y + 26} fontSize="7" fill="var(--nq-text-mute)">{layer.desc}</text>
                    {isTraced && (
                      <circle cx="50" cy={y + 17} r="5" fill={layer.color}>
                        <animate attributeName="opacity" values="1;0.3;1" dur="0.5s" repeatCount="indefinite" />
                      </circle>
                    )}
                  </g>
                )
              })}

              {/* Phone */}
              <rect x="370" y="150" width="25" height="40" rx="4" fill="var(--nq-bg)" stroke="var(--nq-beginner)" strokeWidth="1" />
              <text x="383" y="175" textAnchor="middle" fontSize="7" fill="var(--nq-beginner)">📱</text>
              <line x1="370" y1="170" x2="330" y2="170" stroke="var(--nq-beginner)" strokeWidth="1" strokeDasharray="3 2" />

              {/* PC */}
              <rect x="370" y="95" width="25" height="25" rx="3" fill="var(--nq-bg)" stroke="var(--nq-ccna)" strokeWidth="1" />
              <text x="383" y="112" textAnchor="middle" fontSize="7" fill="var(--nq-ccna)">PC</text>
              <line x1="370" y1="107" x2="330" y2="107" stroke="var(--nq-ccna)" strokeWidth="1" />
            </svg>

            <div className="flex gap-2 mt-3 justify-center">
              <button onClick={tracePacket}
                className="nq-focus rounded-lg border border-[var(--nq-accent)] bg-[var(--nq-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--nq-accent)] hover:border-[var(--nq-accent)] transition">
                Trace a packet (Phone → Google)
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Detail panel */}
      {activeLayer && (
        <div className="nq-panel p-4" style={{ borderLeft: `3px solid ${LAYERS.find(l => l.id === activeLayer)!.color}` }}>
          <h4 className="text-xs uppercase tracking-widest text-[var(--nq-text-mute)] mb-1">
            {LAYERS.find(l => l.id === activeLayer)!.label}
          </h4>
          <p className="text-sm text-[var(--nq-text-dim)] leading-relaxed">
            {LAYERS.find(l => l.id === activeLayer)!.detail}
          </p>
        </div>
      )}

      {log.length > 0 && (
        <div className="nq-panel p-4">
          <h4 className="text-xs uppercase tracking-widest text-[var(--nq-text-mute)] mb-2">Log</h4>
          <div className="space-y-1 max-h-48 overflow-y-auto">
            {log.map((l, i) => (
              <p key={i} className={`text-sm ${l === '' ? 'h-2' : 'text-[var(--nq-text-dim)]'}`}>{l}</p>
            ))}
          </div>
        </div>
      )}

      <div className="nq-panel p-4 text-sm text-[var(--nq-text-dim)] leading-relaxed">
        <p><strong className="text-[var(--nq-text)]">Key insight:</strong> Your home "router" is actually four devices fused into one box: a router (Layer 3), a NAT/firewall, a switch (Layer 2), and a Wi-Fi access point. Enterprise networks use separate, dedicated hardware for each role — that is why they scale better and are easier to troubleshoot.</p>
      </div>
    </div>
  )
}

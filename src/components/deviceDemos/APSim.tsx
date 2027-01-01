import { useState, useCallback } from 'react'

type Phase = 'scanning' | 'pick' | 'auth' | 'connected' | 'roaming' | 'roamed'

interface AP {
  id: string
  ssid: string
  channel: number
  signal: number
  x: number
}

const APS: AP[] = [
  { id: 'ap1', ssid: 'OfficeNet', channel: 1, signal: -45, x: 100 },
  { id: 'ap2', ssid: 'OfficeNet', channel: 6, signal: -72, x: 300 },
]

interface ScanResult {
  ap: AP
  signal: number
}

export function APSim() {
  const [phase, setPhase] = useState<Phase>('scanning')
  const [connected, setConnected] = useState<string | null>(null)
  const [scanResults, setScanResults] = useState<ScanResult[]>([])
  const [log, setLog] = useState<string[]>([])
  const [laptopX, setLaptopX] = useState(100)

  const scan = useCallback(() => {
    setPhase('scanning')
    setConnected(null)
    setLog(['Laptop sends Probe Request on each channel...'])
    setScanResults([])

    setTimeout(() => {
      const results: ScanResult[] = APS.map(ap => ({
        ap,
        signal: ap.signal + Math.floor(Math.random() * 6 - 3),
      })).sort((a, b) => b.signal - a.signal)
      setScanResults(results)
      setPhase('pick')
      setLog(prev => [
        ...prev,
        `Found ${results.length} SSIDs on different channels`,
        `Best signal: ${results[0].ap.ssid} (Ch ${results[0].ap.channel}) at ${results[0].signal} dBm`,
      ])
    }, 1200)
  }, [])

  const associate = useCallback((apId: string) => {
    const ap = APS.find(a => a.id === apId)!
    setPhase('auth')
    setLog(prev => [...prev, `Sending Association Request to AP on Ch ${ap.channel}...`])
    setLaptopX(ap.x)

    setTimeout(() => {
      setLog(prev => [...prev, '4-way handshake (WPA2): ANonce → SNonce → PTK installed → GTK installed'])
      setTimeout(() => {
        setConnected(apId)
        setPhase('connected')
        setLog(prev => [...prev, `Connected! DHCP assigns 10.0.1.42. Data flows through AP → switch → network.`])
      }, 800)
    }, 1000)
  }, [])

  const roam = useCallback(() => {
    if (!connected) return
    const other = APS.find(a => a.id !== connected)!
    setPhase('roaming')
    setLog(prev => [...prev, `Signal weakening on current AP... RSSI drops below -75 dBm`, `Laptop probes for a better AP...`])

    setTimeout(() => {
      setLog(prev => [...prev, `Found ${other.ssid} on Ch ${other.channel} with stronger signal`, 'Sending Re-Association Request to new AP (802.11r fast roam)'])
      setLaptopX(other.x)
      setTimeout(() => {
        setConnected(other.id)
        setPhase('roamed')
        setLog(prev => [...prev, `Roamed! New AP notifies WLC. Same IP, same session — user notices nothing.`])
      }, 800)
    }, 1200)
  }, [connected])

  const apColor = (ap: AP) => {
    if (connected === ap.id) return 'var(--nq-ok)'
    if (phase === 'auth' && laptopX === ap.x) return 'var(--nq-warn)'
    return 'var(--nq-border)'
  }

  return (
    <div className="space-y-4">
      <div className="nq-panel p-4">
        <p className="text-xs uppercase tracking-widest text-[var(--nq-text-mute)] mb-3">Wi-Fi association & roaming</p>
        <svg viewBox="0 0 400 200" className="w-full max-w-md mx-auto" style={{ fontFamily: 'var(--font-mono, monospace)' }}>
          {/* APs */}
          {APS.map(ap => (
            <g key={ap.id}>
              {/* Radio waves */}
              {(connected === ap.id || phase === 'scanning') && (
                <>
                  <circle cx={ap.x} cy="40" r="30" fill="none" stroke={apColor(ap)} strokeWidth="0.8" opacity="0.3">
                    <animate attributeName="r" values="20;50;20" dur="2s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.4;0;0.4" dur="2s" repeatCount="indefinite" />
                  </circle>
                  <circle cx={ap.x} cy="40" r="20" fill="none" stroke={apColor(ap)} strokeWidth="0.8" opacity="0.3">
                    <animate attributeName="r" values="10;40;10" dur="2s" repeatCount="indefinite" begin="0.5s" />
                    <animate attributeName="opacity" values="0.4;0;0.4" dur="2s" repeatCount="indefinite" begin="0.5s" />
                  </circle>
                </>
              )}
              {/* AP box */}
              <rect x={ap.x - 25} y="20" width="50" height="36" rx="6"
                fill="var(--nq-bg)" stroke={apColor(ap)} strokeWidth="1.5" />
              <text x={ap.x} y="35" textAnchor="middle" fontSize="7" fill={apColor(ap)} fontWeight="bold">AP</text>
              <text x={ap.x} y="48" textAnchor="middle" fontSize="6" fill="var(--nq-text-mute)">Ch {ap.channel}</text>

              {/* Uplink to switch */}
              <line x1={ap.x} y1="56" x2={ap.x} y2="80" stroke="var(--nq-border)" strokeWidth="1" strokeDasharray="3 2" />
              <text x={ap.x} y="90" textAnchor="middle" fontSize="6" fill="var(--nq-text-mute)">→ Switch</text>
            </g>
          ))}

          {/* Laptop */}
          <g>
            <rect x={laptopX - 20} y="130" width="40" height="26" rx="4"
              fill="var(--nq-bg)" stroke={connected ? 'var(--nq-ok)' : 'var(--nq-text-mute)'} strokeWidth="1.5">
              <animate attributeName="x" to={laptopX - 20} dur="0.6s" fill="freeze" />
            </rect>
            <text x={laptopX} y="148" textAnchor="middle" fontSize="8" fill="var(--nq-text-dim)">💻</text>

            {/* Connection line */}
            {connected && (
              <line x1={laptopX} y1="130" x2={APS.find(a => a.id === connected)!.x} y2="56"
                stroke="var(--nq-ok)" strokeWidth="1.5" strokeDasharray="4 3">
                <animate attributeName="strokeDashoffset" from="14" to="0" dur="0.6s" repeatCount="indefinite" />
              </line>
            )}
          </g>

          {/* Phase label */}
          <text x="200" y="185" textAnchor="middle" fontSize="9" fill="var(--nq-text-mute)" fontWeight="bold">
            {phase === 'scanning' && '🔍 Scanning...'}
            {phase === 'pick' && '📡 Pick an AP'}
            {phase === 'auth' && '🔐 Authenticating...'}
            {phase === 'connected' && '✅ Connected'}
            {phase === 'roaming' && '🔄 Roaming...'}
            {phase === 'roamed' && '✅ Roamed!'}
          </text>
        </svg>

        {/* Scan results table */}
        {scanResults.length > 0 && phase === 'pick' && (
          <div className="mt-3 border border-[var(--nq-border)] rounded-lg overflow-hidden">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-[var(--nq-surface)] text-[var(--nq-text-mute)]">
                  <th className="px-3 py-1.5 text-left">SSID</th>
                  <th className="px-3 py-1.5 text-left">Channel</th>
                  <th className="px-3 py-1.5 text-left">Signal</th>
                  <th className="px-3 py-1.5"></th>
                </tr>
              </thead>
              <tbody>
                {scanResults.map(r => (
                  <tr key={r.ap.id} className="border-t border-[var(--nq-border)]">
                    <td className="px-3 py-1.5 font-semibold">{r.ap.ssid}</td>
                    <td className="px-3 py-1.5">{r.ap.channel}</td>
                    <td className="px-3 py-1.5">{r.signal} dBm</td>
                    <td className="px-3 py-1.5">
                      <button onClick={() => associate(r.ap.id)}
                        className="nq-focus rounded border border-[var(--nq-accent)] px-2 py-0.5 text-[10px] font-bold text-[var(--nq-accent)] hover:bg-[var(--nq-accent)] hover:text-white transition">
                        Connect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex gap-2 mt-3 justify-center flex-wrap">
          <button onClick={scan}
            className="nq-focus rounded-lg border border-[var(--nq-border)] bg-[var(--nq-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--nq-accent)] hover:border-[var(--nq-accent)] transition">
            Scan for Wi-Fi
          </button>
          {connected && (
            <button onClick={roam}
              className="nq-focus rounded-lg border border-[var(--nq-border)] bg-[var(--nq-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--nq-warn)] hover:border-[var(--nq-warn)] transition">
              Walk to other AP (Roam)
            </button>
          )}
        </div>
      </div>

      {log.length > 0 && (
        <div className="nq-panel p-4">
          <h4 className="text-xs uppercase tracking-widest text-[var(--nq-text-mute)] mb-2">Protocol log</h4>
          <ol className="space-y-1">
            {log.map((l, i) => (
              <li key={i} className="flex gap-2 text-sm">
                <span className="shrink-0 font-bold text-[var(--nq-accent)]">{i + 1}.</span>
                <span className="text-[var(--nq-text-dim)]">{l}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      <div className="nq-panel p-4 text-sm text-[var(--nq-text-dim)] leading-relaxed">
        <p><strong className="text-[var(--nq-text)]">Key insight:</strong> An AP is a Layer 2 bridge between wireless and wired. When two APs share the same SSID, your device can roam between them without dropping the connection. The WLC (Wireless LAN Controller) coordinates — it tells AP-2 your MAC and keys before you arrive.</p>
      </div>
    </div>
  )
}

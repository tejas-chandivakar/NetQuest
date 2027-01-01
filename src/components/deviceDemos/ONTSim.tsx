import { useState, useCallback } from 'react'

type ONTState = 'off' | 'booting' | 'registering' | 'online' | 'los'

export function ONTSim() {
  const [state, setState] = useState<ONTState>('off')
  const [log, setLog] = useState<string[]>([])

  const boot = useCallback(() => {
    setState('booting')
    setLog(['Power on — ONT initializes internal GPON optics...'])

    setTimeout(() => {
      setState('registering')
      setLog(prev => [...prev, 'PON LED blinking — ONT sends serial number upstream to OLT', 'OLT at the ISP verifies the ONT\'s serial against its whitelist...'])

      setTimeout(() => {
        setState('online')
        setLog(prev => [
          ...prev,
          'OLT assigns a GPON Encapsulation Method (GEM) port',
          'ONT configured: VLAN tagged, bandwidth profile applied',
          'PON LED solid green — registered and receiving downstream frames',
          'LAN1 LED on — ready to pass Ethernet to your home router',
        ])
      }, 1500)
    }, 1200)
  }, [])

  const triggerLOS = useCallback(() => {
    setState('los')
    setLog(prev => [
      ...prev,
      '⚠ Fibre disconnected or dirty connector!',
      'LOS LED turns RED — Loss of Signal',
      'PON LED off — lost registration with OLT',
      'All LAN traffic stops — your internet is down',
      'Fix: clean the SC/APC connector with a lint-free wipe, or check if the cable is bent',
    ])
  }, [])

  const reset = useCallback(() => {
    setState('off')
    setLog([])
  }, [])

  const ledColor = (led: string) => {
    switch (led) {
      case 'PWR': return state !== 'off' ? '#22c55e' : '#333'
      case 'PON':
        if (state === 'registering') return '#eab308'
        if (state === 'online') return '#22c55e'
        return '#333'
      case 'LOS': return state === 'los' ? '#ef4444' : '#333'
      case 'LAN1': return state === 'online' ? '#22c55e' : '#333'
      default: return '#333'
    }
  }

  return (
    <div className="space-y-4">
      <div className="nq-panel p-4">
        <p className="text-xs uppercase tracking-widest text-[var(--nq-text-mute)] mb-3">GPON ONT — Fibre to Ethernet</p>

        <svg viewBox="0 0 420 160" className="w-full max-w-md mx-auto" style={{ fontFamily: 'var(--font-mono, monospace)' }}>
          {/* ISP side */}
          <rect x="10" y="40" width="70" height="40" rx="4" fill="var(--nq-bg)" stroke="var(--nq-ccnp)" strokeWidth="1.5" />
          <text x="45" y="57" textAnchor="middle" fontSize="7" fill="var(--nq-ccnp)" fontWeight="bold">ISP OLT</text>
          <text x="45" y="70" textAnchor="middle" fontSize="6" fill="var(--nq-text-mute)">Fibre hub</text>

          {/* Fibre line */}
          <line x1="80" y1="60" x2="130" y2="60"
            stroke={state === 'los' ? 'var(--nq-err)' : state === 'online' ? 'var(--nq-ok)' : 'var(--nq-border)'}
            strokeWidth="2" strokeDasharray={state === 'los' ? '4 4' : 'none'} />
          <text x="105" y="52" textAnchor="middle" fontSize="6" fill="var(--nq-text-mute)">Fibre</text>
          {state === 'los' && (
            <text x="105" y="78" textAnchor="middle" fontSize="10" fill="var(--nq-err)">✂</text>
          )}

          {/* ONT box */}
          <rect x="130" y="25" width="160" height="70" rx="6"
            fill="var(--nq-surface)" stroke={state === 'los' ? 'var(--nq-err)' : state === 'online' ? 'var(--nq-ok)' : 'var(--nq-border)'} strokeWidth="1.5" />
          <text x="210" y="42" textAnchor="middle" fontSize="8" fill="var(--nq-text)" fontWeight="bold">ONT</text>

          {/* LEDs */}
          {['PWR', 'PON', 'LOS', 'LAN1'].map((led, i) => (
            <g key={led}>
              <circle cx={155 + i * 30} cy="60" r="5" fill={ledColor(led)}>
                {led === 'PON' && state === 'registering' && (
                  <animate attributeName="opacity" values="1;0.2;1" dur="0.6s" repeatCount="indefinite" />
                )}
                {led === 'LOS' && state === 'los' && (
                  <animate attributeName="opacity" values="1;0.3;1" dur="0.5s" repeatCount="indefinite" />
                )}
              </circle>
              <text x={155 + i * 30} y="78" textAnchor="middle" fontSize="6" fill="var(--nq-text-mute)">{led}</text>
            </g>
          ))}

          {/* Output to router */}
          <line x1="290" y1="60" x2="340" y2="60"
            stroke={state === 'online' ? 'var(--nq-ok)' : 'var(--nq-border)'}
            strokeWidth="2" />
          <text x="315" y="52" textAnchor="middle" fontSize="6" fill="var(--nq-text-mute)">Ethernet</text>

          {/* Router */}
          <rect x="340" y="40" width="70" height="40" rx="4" fill="var(--nq-bg)" stroke="var(--nq-border)" strokeWidth="1.5" />
          <text x="375" y="57" textAnchor="middle" fontSize="7" fill="var(--nq-text-dim)" fontWeight="bold">Router</text>
          <text x="375" y="70" textAnchor="middle" fontSize="6" fill="var(--nq-text-mute)">Your home</text>

          {/* Data flow arrows when online */}
          {state === 'online' && (
            <>
              <polygon points="120,56 130,60 120,64" fill="var(--nq-ok)">
                <animate attributeName="opacity" values="1;0.3;1" dur="0.8s" repeatCount="indefinite" />
              </polygon>
              <polygon points="300,56 290,60 300,64" fill="var(--nq-ok)">
                <animate attributeName="opacity" values="1;0.3;1" dur="0.8s" repeatCount="indefinite" begin="0.4s" />
              </polygon>
            </>
          )}

          {/* Legend */}
          <text x="210" y="115" textAnchor="middle" fontSize="7" fill="var(--nq-text-mute)">
            {state === 'off' && 'Click "Power On" to start'}
            {state === 'booting' && 'Initializing optics...'}
            {state === 'registering' && 'Registering with ISP OLT...'}
            {state === 'online' && 'Online — converting fibre ↔ Ethernet'}
            {state === 'los' && '⚠ LOSS OF SIGNAL — fibre is cut or dirty'}
          </text>
        </svg>

        <div className="flex gap-2 mt-3 justify-center flex-wrap">
          <button onClick={boot} disabled={state !== 'off' && state !== 'los'}
            className="nq-focus rounded-lg border border-[var(--nq-border)] bg-[var(--nq-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--nq-ok)] hover:border-[var(--nq-ok)] transition disabled:opacity-40">
            Power On
          </button>
          {state === 'online' && (
            <button onClick={triggerLOS}
              className="nq-focus rounded-lg border border-[var(--nq-border)] bg-[var(--nq-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--nq-err)] hover:border-[var(--nq-err)] transition">
              Cut the fibre
            </button>
          )}
          <button onClick={reset}
            className="nq-focus rounded-lg border border-[var(--nq-border)] bg-[var(--nq-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--nq-text-mute)] hover:border-[var(--nq-text-dim)] transition">
            Reset
          </button>
        </div>
      </div>

      {log.length > 0 && (
        <div className="nq-panel p-4">
          <h4 className="text-xs uppercase tracking-widest text-[var(--nq-text-mute)] mb-2">What happened</h4>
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
        <p><strong className="text-[var(--nq-text)]">Key insight:</strong> An ONT is a media converter — fibre in, Ethernet out. It speaks GPON protocol upstream to the ISP's OLT. The most common failure is a red LOS LED, which means the fibre is physically broken or the SC/APC connector is dirty. Always check the LOS LED first when your internet goes down.</p>
      </div>
    </div>
  )
}

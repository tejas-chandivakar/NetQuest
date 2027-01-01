import { useState, useCallback } from 'react'

interface Port {
  id: string
  label: string
  x: number
}

const PORTS: Port[] = [
  { id: 'p1', label: 'Port 1', x: 60 },
  { id: 'p2', label: 'Port 2', x: 160 },
  { id: 'p3', label: 'Port 3', x: 260 },
  { id: 'p4', label: 'Port 4', x: 360 },
]

type Phase = 'idle' | 'arrive' | 'flood' | 'collision' | 'done'

interface Frame {
  from: string
  to: string
}

export function HubSim() {
  const [sender, setSender] = useState<string | null>(null)
  const [dest, setDest] = useState<string | null>(null)
  const [phase, setPhase] = useState<Phase>('idle')
  const [frame, setFrame] = useState<Frame | null>(null)
  const [collision, setCollision] = useState(false)
  const [secondSender, setSecondSender] = useState<string | null>(null)
  const [log, setLog] = useState<string[]>([])

  const reset = useCallback(() => {
    setSender(null)
    setDest(null)
    setPhase('idle')
    setFrame(null)
    setCollision(false)
    setSecondSender(null)
    setLog([])
  }, [])

  const sendFrame = useCallback((fromId: string) => {
    if (phase !== 'idle' && phase !== 'done') return
    reset()
    const others = PORTS.filter(p => p.id !== fromId)
    const target = others[Math.floor(Math.random() * others.length)]
    const f: Frame = { from: fromId, to: target.id }
    setFrame(f)
    setSender(fromId)
    setDest(target.id)
    setPhase('arrive')
    setLog([`Frame arrives on ${PORTS.find(p => p.id === fromId)!.label} destined for ${target.label}`])

    setTimeout(() => {
      setPhase('flood')
      setLog(prev => [...prev, 'Hub has no MAC table — floods frame out ALL other ports'])
      setTimeout(() => {
        setPhase('done')
        setLog(prev => [...prev, `${target.label} accepts the frame. Others ignore it.`])
      }, 1500)
    }, 1000)
  }, [phase, reset])

  const triggerCollision = useCallback(() => {
    if (phase !== 'idle' && phase !== 'done') return
    reset()
    const f: Frame = { from: 'p1', to: 'p3' }
    setFrame(f)
    setSender('p1')
    setDest('p3')
    setSecondSender('p4')
    setPhase('arrive')
    setLog(['Port 1 sends a frame...', 'Port 4 sends at the same time!'])

    setTimeout(() => {
      setPhase('collision')
      setCollision(true)
      setLog(prev => [...prev, 'COLLISION! Both signals overlap on the shared bus.', 'Both senders back off and wait a random time (CSMA/CD).'])
      setTimeout(() => {
        setPhase('done')
        setCollision(false)
      }, 2000)
    }, 1000)
  }, [phase, reset])

  const portColor = (p: Port) => {
    if (collision) return 'var(--nq-err)'
    if (p.id === sender && (phase === 'arrive' || phase === 'flood')) return 'var(--nq-accent)'
    if (p.id === secondSender && phase !== 'idle' && phase !== 'done') return 'var(--nq-warn)'
    if (phase === 'flood' && p.id !== sender) return 'var(--nq-ok)'
    return 'var(--nq-border)'
  }

  return (
    <div className="space-y-4">
      <div className="nq-panel p-4">
        <p className="text-xs uppercase tracking-widest text-[var(--nq-text-mute)] mb-3">Click a port to send a frame</p>
        <svg viewBox="0 0 420 200" className="w-full max-w-md mx-auto" style={{ fontFamily: 'var(--font-mono, monospace)' }}>
          {/* Hub body */}
          <rect x="20" y="70" width="380" height="60" rx="6"
            fill="var(--nq-surface)" stroke={collision ? 'var(--nq-err)' : 'var(--nq-border)'}
            strokeWidth={collision ? 2 : 1} />
          <text x="210" y="105" textAnchor="middle" fill="var(--nq-text-mute)" fontSize="12" fontWeight="bold">
            HUB — Shared Bus
          </text>

          {/* Ports */}
          {PORTS.map(p => (
            <g key={p.id} onClick={() => sendFrame(p.id)} className="cursor-pointer">
              <line x1={p.x} y1="30" x2={p.x} y2="70"
                stroke={portColor(p)} strokeWidth="3"
                strokeDasharray={phase === 'flood' && p.id !== sender ? '4 3' : 'none'}>
                {phase === 'flood' && p.id !== sender && (
                  <animate attributeName="strokeDashoffset" from="14" to="0" dur="0.4s" repeatCount="indefinite" />
                )}
              </line>
              <rect x={p.x - 16} y="6" width="32" height="24" rx="4"
                fill="var(--nq-bg)" stroke={portColor(p)} strokeWidth="1.5" />
              <text x={p.x} y="22" textAnchor="middle" fontSize="8" fill={portColor(p)}>
                {p.label.replace('Port ', 'P')}
              </text>

              {/* PC icon below */}
              <rect x={p.x - 14} y="150" width="28" height="20" rx="3"
                fill="var(--nq-bg)" stroke={portColor(p)} strokeWidth="1" />
              <text x={p.x} y="165" textAnchor="middle" fontSize="7" fill="var(--nq-text-dim)">PC</text>
              <line x1={p.x} y1="130" x2={p.x} y2="150"
                stroke={portColor(p)} strokeWidth="1.5" />

              {/* Arrow showing frame direction */}
              {phase === 'arrive' && p.id === sender && (
                <polygon points={`${p.x - 4},55 ${p.x + 4},55 ${p.x},65`} fill="var(--nq-accent)">
                  <animate attributeName="opacity" values="1;0.3;1" dur="0.6s" repeatCount="indefinite" />
                </polygon>
              )}
              {phase === 'flood' && p.id !== sender && (
                <polygon points={`${p.x - 4},75 ${p.x + 4},75 ${p.x},85`} fill="var(--nq-ok)">
                  <animate attributeName="opacity" values="1;0.3;1" dur="0.6s" repeatCount="indefinite" />
                </polygon>
              )}

              {/* Dest marker */}
              {phase === 'done' && p.id === dest && !collision && (
                <text x={p.x} y="145" textAnchor="middle" fontSize="14" fill="var(--nq-ok)">✓</text>
              )}
            </g>
          ))}

          {/* Collision burst */}
          {collision && (
            <g>
              <text x="210" y="55" textAnchor="middle" fontSize="20" fill="var(--nq-err)">
                <animate attributeName="opacity" values="1;0;1" dur="0.3s" repeatCount="indefinite" />
                💥
              </text>
            </g>
          )}
        </svg>

        <div className="flex gap-2 mt-3 justify-center">
          <button onClick={triggerCollision}
            className="nq-focus rounded-lg border border-[var(--nq-border)] bg-[var(--nq-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--nq-warn)] hover:border-[var(--nq-warn)] transition">
            Trigger Collision
          </button>
          <button onClick={reset}
            className="nq-focus rounded-lg border border-[var(--nq-border)] bg-[var(--nq-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--nq-text-mute)] hover:border-[var(--nq-text-dim)] transition">
            Reset
          </button>
        </div>
      </div>

      {/* Log */}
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
        <p><strong className="text-[var(--nq-text)]">Key insight:</strong> A hub is a Layer 1 repeater. It has no intelligence — every frame goes to every port. That means every device shares the same bandwidth and collisions are inevitable when two talk at once. This is why hubs were replaced by switches.</p>
      </div>
    </div>
  )
}

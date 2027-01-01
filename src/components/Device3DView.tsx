import { useState, useRef, useCallback, useEffect } from 'react'
import type { DeviceFace, DevicePort, DeviceLed } from '../data/devices'
import type { Selection } from './DevicePanel'

const PORT_FILL: Record<DevicePort['type'], string> = {
  rj45: '#1a1a1a', fiber: '#ff9900', console: '#0a6eb4', usb: '#444',
  power: '#222', sfp: '#2a2a2a', rj11: '#888', coax: '#555',
  antenna: '#333', gpon: '#2a9d8f', aux: '#666',
}

const PORT_STROKE: Record<DevicePort['type'], string> = {
  rj45: '#eee', fiber: '#fff', console: '#cfe', usb: '#ccc',
  power: '#ffd', sfp: '#ddd', rj11: '#fff', coax: '#fff',
  antenna: '#fff', gpon: '#fff', aux: '#fff',
}

function FaceSVG({
  face,
  selected,
  onSelect,
  interactive,
}: {
  face: DeviceFace
  selected: Selection
  onSelect: (sel: Selection) => void
  interactive: boolean
}) {
  const bg =
    face.style === 'cable' ? 'transparent'
    : face.style === 'ap-ceiling' ? '#f5f5f5'
    : face.style === 'ont' ? '#ffffff'
    : face.style === 'rack-home' ? '#202020'
    : face.style === 'card' ? '#0d1117'
    : '#1a1a1a'

  const stroke = face.accent ?? '#555'

  return (
    <svg viewBox={`0 0 ${face.width} ${face.height}`} width="100%" height="100%"
      style={{ display: 'block' }} preserveAspectRatio="xMidYMid meet">
      {face.style === 'cable' ? (
        <>
          <line x1={60} y1={face.height / 2} x2={face.width - 60} y2={face.height / 2}
            stroke={stroke} strokeWidth={4} />
          <line x1={60} y1={face.height / 2} x2={face.width - 60} y2={face.height / 2}
            stroke="#fff" strokeWidth={1} strokeDasharray="6 4" opacity={0.3} />
        </>
      ) : face.style === 'ap-ceiling' ? (
        <circle cx={face.width / 2} cy={face.height / 2}
          r={Math.min(face.width, face.height) / 2 - 10} fill={bg} stroke={stroke} strokeWidth={2} />
      ) : (
        <rect x={2} y={2} width={face.width - 4} height={face.height - 4}
          rx={face.style === 'rack-home' || face.style === 'ont' ? 14 : 4}
          fill={bg} stroke={stroke} strokeWidth={2} />
      )}

      {face.ports.map(p => {
        const w = p.w ?? 24, h = p.h ?? 20
        const fill = PORT_FILL[p.type]
        const sel = selected?.kind === 'port' && selected.port.id === p.id
        const sk = sel ? 'var(--nq-accent)' : PORT_STROKE[p.type]
        const rx = p.type === 'fiber' || p.type === 'gpon' ? 10 : 2
        return (
          <g key={p.id} onClick={interactive ? () => onSelect({ kind: 'port', port: p }) : undefined}
            style={{ cursor: interactive ? 'pointer' : 'default' }}
            transform={`translate(${p.x},${p.y})`}>
            <rect width={w} height={h} rx={rx} fill={fill} stroke={sk} strokeWidth={sel ? 2.5 : 1} />
            {p.type === 'rj45' && <>
              <rect x={4} y={h - 5} width={w - 8} height={3} fill="#666" />
              <rect x={w / 2 - 4} y={h - 8} width={8} height={3} fill="#555" />
            </>}
            {p.type === 'sfp' && <rect x={3} y={3} width={w - 6} height={h - 6} fill="#111" stroke="#666" />}
            {(p.type === 'fiber' || p.type === 'gpon') && <circle cx={w / 2} cy={h / 2} r={3} fill="#fff" />}
            {p.type === 'power' && <text x={w / 2} y={h / 2 + 4} textAnchor="middle" fill="#ff0" fontSize={12} fontWeight="bold">⏻</text>}
            {p.type === 'console' && <text x={w / 2} y={h / 2 + 3} textAnchor="middle" fill="#cfe" fontSize={8} fontWeight="bold">CON</text>}
            {p.type === 'usb' && <text x={w / 2} y={h / 2 + 3} textAnchor="middle" fill="#fff" fontSize={8} fontWeight="bold">USB</text>}
          </g>
        )
      })}

      {face.leds.map(l => {
        const sel = selected?.kind === 'led' && selected.led.id === l.id
        return (
          <g key={l.id} onClick={interactive ? () => onSelect({ kind: 'led', led: l }) : undefined}
            style={{ cursor: interactive ? 'pointer' : 'default' }}
            transform={`translate(${l.x},${l.y})`}>
            <circle r={sel ? 7 : 5} fill="var(--nq-ok)"
              stroke={sel ? 'var(--nq-accent)' : '#fff'} strokeWidth={sel ? 2 : 1} />
            <text x={0} y={18} textAnchor="middle" fontSize={9} fill="#ddd">{l.label}</text>
          </g>
        )
      })}
    </svg>
  )
}

function SideFace({ width, height, color }: { width: number; height: number; color: string }) {
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="100%"
      style={{ display: 'block' }} preserveAspectRatio="xMidYMid meet">
      <rect x={1} y={1} width={width - 2} height={height - 2} rx={3} fill={color} stroke="#555" strokeWidth={1} />
      <line x1={0} y1={height * 0.3} x2={width} y2={height * 0.3} stroke="#444" strokeWidth={0.5} />
      <line x1={0} y1={height * 0.7} x2={width} y2={height * 0.7} stroke="#444" strokeWidth={0.5} />
    </svg>
  )
}

function TopFace({ width, height, color, label }: { width: number; height: number; color: string; label?: string }) {
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="100%"
      style={{ display: 'block' }} preserveAspectRatio="xMidYMid meet">
      <rect x={1} y={1} width={width - 2} height={height - 2} rx={3} fill={color} stroke="#555" strokeWidth={1} />
      {label && (
        <text x={width / 2} y={height / 2 + 4} textAnchor="middle" fill="#999" fontSize={12} fontWeight="bold">
          {label}
        </text>
      )}
    </svg>
  )
}

interface Device3DViewProps {
  front: DeviceFace
  back?: DeviceFace
  selected: Selection
  onSelect: (sel: Selection) => void
  deviceName?: string
}

export function Device3DView({ front, back, selected, onSelect, deviceName }: Device3DViewProps) {
  const [rotX, setRotX] = useState(-15)
  const [rotY, setRotY] = useState(-25)
  const [autoRotate, setAutoRotate] = useState(false)
  const dragging = useRef(false)
  const lastPos = useRef({ x: 0, y: 0 })
  const containerRef = useRef<HTMLDivElement>(null)
  const animRef = useRef<number>(0)

  const faceW = front.width
  const faceH = front.height
  const depth = Math.max(40, Math.round(faceH * 0.6))

  const bodyColor =
    front.style === 'cable' ? '#333'
    : front.style === 'ap-ceiling' ? '#e8e8e8'
    : front.style === 'ont' ? '#f0f0f0'
    : front.style === 'rack-home' ? '#1a1a1a'
    : front.style === 'card' ? '#0d1117'
    : '#1e1e1e'

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    dragging.current = true
    lastPos.current = { x: e.clientX, y: e.clientY }
    setAutoRotate(false)
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
  }, [])

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    if (!dragging.current) return
    const dx = e.clientX - lastPos.current.x
    const dy = e.clientY - lastPos.current.y
    setRotY(prev => prev + dx * 0.5)
    setRotX(prev => Math.max(-60, Math.min(60, prev - dy * 0.5)))
    lastPos.current = { x: e.clientX, y: e.clientY }
  }, [])

  const onPointerUp = useCallback(() => {
    dragging.current = false
  }, [])

  useEffect(() => {
    if (!autoRotate) { cancelAnimationFrame(animRef.current); return }
    let frame = 0
    const tick = () => {
      setRotY(prev => prev + 0.3)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    animRef.current = frame
    return () => cancelAnimationFrame(frame)
  }, [autoRotate])

  const resetView = useCallback((view: 'front' | 'back' | 'top' | 'angle') => {
    setAutoRotate(false)
    switch (view) {
      case 'front': setRotX(0); setRotY(0); break
      case 'back': setRotX(0); setRotY(180); break
      case 'top': setRotX(-90); setRotY(0); break
      case 'angle': setRotX(-15); setRotY(-25); break
    }
  }, [])

  const scale = Math.min(1, 380 / faceW)
  const boxW = faceW * scale
  const boxH = faceH * scale
  const boxD = depth * scale

  const isFrontFacing = Math.abs(((rotY % 360) + 360) % 360 - 0) < 90 || Math.abs(((rotY % 360) + 360) % 360 - 360) < 90

  return (
    <div className="space-y-3">
      <div
        ref={containerRef}
        className="relative overflow-hidden rounded-xl border border-[var(--nq-border)] bg-[var(--nq-bg)]"
        style={{
          height: Math.max(260, boxH + 120),
          perspective: '800px',
          touchAction: 'none',
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
      >
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: boxW,
            height: boxH,
            transformStyle: 'preserve-3d',
            transform: `translate(-50%, -50%) rotateX(${rotX}deg) rotateY(${rotY}deg)`,
            transition: dragging.current ? 'none' : 'transform 0.4s ease-out',
          }}
        >
          {/* Front face */}
          <div style={{
            position: 'absolute', width: boxW, height: boxH,
            transform: `translateZ(${boxD / 2}px)`,
            backfaceVisibility: 'hidden',
          }}>
            <FaceSVG face={front} selected={selected} onSelect={onSelect} interactive={isFrontFacing} />
          </div>

          {/* Back face */}
          <div style={{
            position: 'absolute', width: boxW, height: boxH,
            transform: `rotateY(180deg) translateZ(${boxD / 2}px)`,
            backfaceVisibility: 'hidden',
          }}>
            {back ? (
              <FaceSVG face={back} selected={selected} onSelect={onSelect} interactive={!isFrontFacing} />
            ) : (
              <SideFace width={faceW} height={faceH} color={bodyColor} />
            )}
          </div>

          {/* Top face */}
          <div style={{
            position: 'absolute', width: boxW, height: boxD,
            transform: `rotateX(90deg) translateZ(${boxH / 2}px) translateY(${-(boxD - boxH) / 2}px)`,
            transformOrigin: 'center center',
            backfaceVisibility: 'hidden',
          }}>
            <TopFace width={faceW} height={depth} color={bodyColor} label={deviceName} />
          </div>

          {/* Bottom face */}
          <div style={{
            position: 'absolute', width: boxW, height: boxD,
            transform: `rotateX(-90deg) translateZ(${boxH / 2}px) translateY(${(boxD - boxH) / 2}px)`,
            transformOrigin: 'center center',
            backfaceVisibility: 'hidden',
          }}>
            <TopFace width={faceW} height={depth} color={bodyColor} />
          </div>

          {/* Right side */}
          <div style={{
            position: 'absolute', width: boxD, height: boxH,
            transform: `rotateY(90deg) translateZ(${boxW / 2}px) translateX(${(boxD - boxW) / 2}px)`,
            transformOrigin: 'center center',
            backfaceVisibility: 'hidden',
          }}>
            <SideFace width={depth} height={faceH} color={bodyColor} />
          </div>

          {/* Left side */}
          <div style={{
            position: 'absolute', width: boxD, height: boxH,
            transform: `rotateY(-90deg) translateZ(${boxW / 2}px) translateX(${-(boxD - boxW) / 2}px)`,
            transformOrigin: 'center center',
            backfaceVisibility: 'hidden',
          }}>
            <SideFace width={depth} height={faceH} color={bodyColor} />
          </div>
        </div>

        {/* Drag hint */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[10px] text-[var(--nq-text-mute)] pointer-events-none select-none">
          Drag to rotate
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-1.5 flex-wrap justify-center">
        {(['front', 'back', 'top', 'angle'] as const).map(v => (
          <button key={v} onClick={() => resetView(v)}
            className="nq-focus rounded-md border border-[var(--nq-border)] bg-[var(--nq-surface)] px-2.5 py-1 text-[11px] font-semibold text-[var(--nq-text-mute)] hover:text-[var(--nq-text-dim)] hover:border-[var(--nq-text-dim)] transition capitalize">
            {v}
          </button>
        ))}
        <button onClick={() => setAutoRotate(r => !r)}
          className={`nq-focus rounded-md border px-2.5 py-1 text-[11px] font-semibold transition ${
            autoRotate
              ? 'border-[var(--nq-accent)] text-[var(--nq-accent)] bg-[color-mix(in_srgb,var(--nq-accent)_8%,transparent)]'
              : 'border-[var(--nq-border)] text-[var(--nq-text-mute)] bg-[var(--nq-surface)] hover:text-[var(--nq-text-dim)]'
          }`}>
          {autoRotate ? 'Stop spin' : 'Auto spin'}
        </button>
      </div>
    </div>
  )
}

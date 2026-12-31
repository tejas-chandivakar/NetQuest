import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import type { Bi } from '../data/courses'
import type { DeviceKind, PingResult } from '../engine/network'
import { CliSession, MODE_NAME, type CliLine } from '../engine/cli'
import {
  PORTS,
  addCable,
  addDevice,
  blankDesign,
  cableRefusal,
  materialise,
  moveDevice,
  removeCable,
  removeDevice,
  setAddress,
  setGateway,
  type BuildDesign,
} from '../lib/buildDesign'
import Topology, { type DeviceType, type LinkSpec, type NodeSpec, type PacketSpec } from '../components/Topology'
import Terminal from '../components/Terminal'
import { PacketTrace } from '../components/PacketInspector'
import LiveTable from '../components/LiveTable'
import PartsList from '../components/PartsList'
import { tablesFor } from '../lib/deviceTables'
import { describeChange, snapshot } from '../lib/netDiff'
import { useT } from '../lib/i18n'
import { rich } from '../components/Prose'
import { ease } from '../lib/useStepPlayer'

const KIND_MAP: Record<DeviceKind, DeviceType> = { pc: 'pc', server: 'server', switch: 'switch', router: 'router' }
const MASKS = ['255.255.255.0', '255.255.255.128', '255.255.0.0', '255.255.255.252']
const PALETTE: DeviceKind[] = ['pc', 'server', 'switch', 'router']

const L = {
  title: { gu: 'Lab Sandbox', hi: 'Lab Sandbox', en: 'Lab Sandbox' } as Bi,
  subtitle: { gu: 'ખાલી canvas — જે મન થાય એ બનાવો, configure કરો, અને packet ટ્રેસ કરો', hi: 'खाली canvas — जो मन करे बनाओ, configure करो, और packet trace करो', en: 'Blank canvas — build anything, configure it, and trace packets' } as Bi,
  add: { gu: 'ઉમેરો', hi: 'जोड़ो', en: 'Add' } as Bi,
  cable: { gu: 'Cable', hi: 'Cable', en: 'Cable' } as Bi,
  cableOn: { gu: 'બીજા ઉપકરણ પર ટેપ કરો', hi: 'दूसरे device पर tap करो', en: 'Tap the other device' } as Bi,
  cablePick: { gu: 'પહેલું ઉપકરણ પસંદ કરો', hi: 'पहला device चुनो', en: 'Tap the first device' } as Bi,
  undo: { gu: 'પાછું', hi: 'वापस', en: 'Undo' } as Bi,
  clear: { gu: 'ભૂંસો', hi: 'मिटाओ', en: 'Clear' } as Bi,
  config: { gu: 'Configure', hi: 'Configure', en: 'Configure' } as Bi,
  topology: { gu: 'Topology', hi: 'Topology', en: 'Topology' } as Bi,
  tables: { gu: 'Tables', hi: 'Tables', en: 'Tables' } as Bi,
  packets: { gu: 'Packets', hi: 'Packets', en: 'Packets' } as Bi,
  devices: { gu: 'ઉપકરણો', hi: 'Devices', en: 'Devices' } as Bi,
  whatHappened: { gu: 'હમણાં શું થયું', hi: 'अभी क्या हुआ', en: 'What just happened' } as Bi,
  nothingYet: { gu: 'હજી કોઈ કમાન્ડ ચાલ્યો નથી.', hi: 'अभी कोई command नहीं चला।', en: 'No command has run yet.' } as Bi,
  noEffect: { gu: 'એ કમાન્ડે કશું બદલ્યું નહીં.', hi: 'उस command ने कुछ नहीं बदला।', en: 'That command changed nothing.' } as Bi,
  youAre: { gu: 'તમે અત્યારે', hi: 'अभी आप', en: 'You are in' } as Bi,
  typeHere: { gu: 'અહીં કમાન્ડ લખો…', hi: 'यहाँ command लिखो…', en: 'type a command…' } as Bi,
  tabHint: { gu: 'Tab = પૂરું કરો · ↑ = પાછલી · ? = મદદ', hi: 'Tab = पूरा करो · ↑ = पिछला · ? = मदद', en: 'Tab completes · ↑ recalls · ? lists commands' } as Bi,
  pingFrom: { gu: 'થી', hi: 'से', en: 'From' } as Bi,
  pingTo: { gu: 'સુધી (IP)', hi: 'तक (IP)', en: 'To (IP)' } as Bi,
  pingRun: { gu: 'Ping', hi: 'Ping', en: 'Ping' } as Bi,
  pingEmpty: { gu: 'Ping ચલાવો — packet નો રસ્તો દેખાશે', hi: 'Ping चलाओ — packet का रास्ता दिखेगा', en: 'Run a ping — the packet path will appear here' } as Bi,
  removeDev: { gu: 'કાઢો', hi: 'हटाओ', en: 'Remove' } as Bi,
  removeCable: { gu: 'Cable કાઢો', hi: 'Cable हटाओ', en: 'Remove cable' } as Bi,
  ip: { gu: 'IP', hi: 'IP', en: 'IP' } as Bi,
  mask: { gu: 'Mask', hi: 'Mask', en: 'Mask' } as Bi,
  gateway: { gu: 'Gateway', hi: 'Gateway', en: 'Gateway' } as Bi,
}

type Tab = 'topology' | 'config' | 'packets'
type CableState = 'off' | 'pick-first' | { first: string }

export default function SandboxPage() {
  const t = useT()
  const [design, setDesign] = useState<BuildDesign>(blankDesign())
  const [history, setHistory] = useState<BuildDesign[]>([])
  const [selected, setSelected] = useState<string | null>(null)
  const [cableMode, setCableMode] = useState<CableState>('off')
  const [tab, setTab] = useState<Tab>('topology')
  const [rev, setRev] = useState(0)

  // CLI state
  const [cliDevice, setCliDevice] = useState<string | null>(null)
  const [cliLines, setCliLines] = useState<CliLine[]>([])
  const sessRef = useRef<CliSession | null>(null)
  const snapRef = useRef<ReturnType<typeof snapshot> | null>(null)
  const [lastChange, setLastChange] = useState<ReturnType<typeof describeChange> | null>(null)

  // Packet inspector state
  const [pingFrom, setPingFrom] = useState('')
  const [pingTo, setPingTo] = useState('')
  const [pingResult, setPingResult] = useState<PingResult | null>(null)

  // Packet animation
  const [animPackets, setAnimPackets] = useState<PacketSpec[]>([])

  const net = useMemo(() => materialise(design), [design])

  // Keep CLI session in sync when design changes
  useEffect(() => {
    if (cliDevice && net.get(cliDevice)) {
      const sess = new CliSession(net, cliDevice)
      sessRef.current = sess
      setRev((r) => r + 1)
      snapRef.current = snapshot(net)
    }
  }, [net, cliDevice])

  // Viewbox
  const VB = { w: 920, h: 440 }

  const push = (next: BuildDesign) => {
    setHistory((h) => [...h, design])
    setDesign(next)
    setRev((r) => r + 1)
  }

  const undo = () => {
    if (!history.length) return
    setDesign(history.at(-1)!)
    setHistory((h) => h.slice(0, -1))
    setRev((r) => r + 1)
  }

  const handleNodeClick = (id: string) => {
    if (cableMode === 'pick-first') {
      setCableMode({ first: id })
      return
    }
    if (typeof cableMode === 'object') {
      const first = cableMode.first
      if (first === id) { setCableMode('off'); return }
      if (!cableRefusal(design, first, id)) {
        push(addCable(design, first, id))
      }
      setCableMode('off')
      return
    }
    setSelected(selected === id ? null : id)
  }

  const handleDrag = useCallback((id: string, _e: ReactPointerEvent) => {
    const svg = document.querySelector<SVGSVGElement>('.sandbox-svg')
    if (!svg) return
    const pt = svg.createSVGPoint()
    const ctm = svg.getScreenCTM()!.inverse()
    const move = (ev: PointerEvent) => {
      pt.x = ev.clientX
      pt.y = ev.clientY
      const svgP = pt.matrixTransform(ctm)
      setDesign((d) => moveDevice(d, id, svgP.x, svgP.y))
    }
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }, [])

  const nodes: NodeSpec[] = design.devices.map((d) => ({
    id: d.id,
    x: d.x,
    y: d.y,
    type: KIND_MAP[d.kind],
    label: d.name,
    sub: Object.values(d.addrs).map((a) => a.ip).filter(Boolean).join(', ') || undefined,
    pulse: selected === d.id,
  }))

  const links: LinkSpec[] = design.links.map((l) => ({
    id: l.id,
    from: l.a.device,
    to: l.b.device,
    state: 'up' as const,
  }))

  const selectedDev = design.devices.find((d) => d.id === selected)

  // CLI handling
  const handleCli = (line: string) => {
    if (!sessRef.current) return
    const before = snapshot(net)
    const out = sessRef.current.exec(line)
    setCliLines((prev) => [...prev, ...out])
    const after = snapshot(net)
    const diff = describeChange(before, after)
    setLastChange(diff.lines.length ? diff : null)
    setRev((r) => r + 1)
  }

  // Ping
  const runPing = () => {
    if (!pingFrom || !pingTo) return
    const result = net.ping(pingFrom, pingTo)
    setPingResult(result)
    // Animate packet along hops
    if (result.hops.length > 1) {
      const pkts: PacketSpec[] = []
      for (let i = 0; i < result.hops.length - 1; i++) {
        const from = result.hops[i].device
        const to = result.hops[i + 1].device
        pkts.push({ id: `pkt-${i}`, from, to, t: 0, color: result.ok ? 'var(--nq-ok)' : 'var(--nq-err)' })
      }
      setAnimPackets(pkts)
      // Animate
      let frame = 0
      const total = 60
      const tick = () => {
        frame++
        const progress = ease(frame / total)
        setAnimPackets(pkts.map((p, i) => {
          const hopProgress = (progress * pkts.length - i)
          return { ...p, t: Math.max(0, Math.min(1, hopProgress)) }
        }))
        if (frame < total) requestAnimationFrame(tick)
        else setTimeout(() => setAnimPackets([]), 500)
      }
      requestAnimationFrame(tick)
    }
  }

  const configDevices = design.devices.filter((d) => d.kind === 'router' || d.kind === 'switch')

  return (
    <div className="mx-auto w-full max-w-[1640px] px-3 pb-8 pt-4 sm:px-5">
      {/* Header */}
      <div className="mb-4">
        <h1 className="text-xl font-extrabold tracking-tight md:text-2xl">{t(L.title)}</h1>
        <p className="mt-1 text-sm text-[var(--nq-text-dim)]">{t(L.subtitle)}</p>
      </div>

      {/* Toolbar */}
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {PALETTE.map((kind) => (
          <button
            key={kind}
            onClick={() => push(addDevice(design, kind, VB.w, VB.h))}
            className="nq-focus rounded-lg border border-[var(--nq-border)] px-2.5 py-1.5 text-xs font-semibold transition hover:border-[var(--nq-border-2)]"
          >
            + {kind.charAt(0).toUpperCase() + kind.slice(1)}
          </button>
        ))}
        <div className="w-px h-6 bg-[var(--nq-border)]" />
        <button
          onClick={() => setCableMode(cableMode === 'off' ? 'pick-first' : 'off')}
          className="nq-focus rounded-lg px-2.5 py-1.5 text-xs font-semibold transition"
          style={cableMode !== 'off'
            ? { background: 'color-mix(in srgb, var(--nq-beginner) 20%, transparent)', border: '1px solid var(--nq-beginner)', color: 'var(--nq-beginner)' }
            : { border: '1px solid var(--nq-border)' }
          }
        >
          🔗 {t(L.cable)}
        </button>
        {cableMode !== 'off' && (
          <span className="text-xs text-[var(--nq-text-mute)]">
            {typeof cableMode === 'object' ? t(L.cableOn) : t(L.cablePick)}
          </span>
        )}
        <div className="ml-auto flex gap-2">
          <button onClick={undo} disabled={!history.length} className="nq-focus rounded-lg border border-[var(--nq-border)] px-2.5 py-1.5 text-xs font-semibold transition disabled:opacity-30">
            ↩ {t(L.undo)}
          </button>
          <button
            onClick={() => { push(blankDesign()); setSelected(null); setCliDevice(null); setCliLines([]); setPingResult(null) }}
            className="nq-focus rounded-lg border border-[var(--nq-border)] px-2.5 py-1.5 text-xs font-semibold text-[var(--nq-err)] transition"
          >
            {t(L.clear)}
          </button>
        </div>
      </div>

      {/* Main layout: Topology + side panel */}
      <div className="grid gap-4 lg:grid-cols-[1fr_380px]">
        {/* Canvas */}
        <div className="nq-panel overflow-hidden rounded-xl" style={{ minHeight: 400 }}>
          <Topology
            nodes={nodes}
            links={links}
            packets={animPackets}
            width={VB.w}
            height={VB.h}
            selected={selected ?? undefined}
            onNodeClick={handleNodeClick}
            onNodePointerDown={handleDrag}
            className="sandbox-svg w-full"
            grid
          />
        </div>

        {/* Side panel */}
        <div className="space-y-3">
          {/* Tabs */}
          <div className="flex gap-1 rounded-lg border border-[var(--nq-border)] p-0.5">
            {(['topology', 'config', 'packets'] as Tab[]).map((k) => {
              const labels: Record<Tab, Bi> = { topology: L.devices, config: L.config, packets: L.packets }
              const active = tab === k
              return (
                <button
                  key={k}
                  onClick={() => setTab(k)}
                  className="nq-focus flex-1 rounded-md px-2.5 py-1.5 text-xs font-semibold transition"
                  style={active
                    ? { background: 'color-mix(in srgb, var(--nq-beginner) 16%, transparent)', color: 'var(--nq-text)' }
                    : { color: 'var(--nq-text-dim)' }
                  }
                >
                  {t(labels[k])}
                </button>
              )
            })}
          </div>

          {/* Topology tab: device details + address editing */}
          {tab === 'topology' && (
            <div className="space-y-3">
              {selectedDev ? (
                <div className="nq-panel rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm">{selectedDev.name}</span>
                    <button
                      onClick={() => { push(removeDevice(design, selectedDev.id)); setSelected(null) }}
                      className="text-xs text-[var(--nq-err)] hover:underline"
                    >
                      {t(L.removeDev)}
                    </button>
                  </div>
                  {/* Address editor */}
                  {PORTS[selectedDev.kind].map((port) => {
                    const addr = selectedDev.addrs[port]
                    return (
                      <div key={port} className="text-xs space-y-1">
                        <span className="font-semibold text-[var(--nq-text-dim)]">{port}</span>
                        <div className="flex gap-1">
                          <input
                            value={addr?.ip ?? ''}
                            onChange={(e) => push(setAddress(design, selectedDev.id, port, { ip: e.target.value }))}
                            placeholder="IP"
                            className="w-28 rounded border border-[var(--nq-border)] bg-[var(--nq-bg)] px-1.5 py-1 nq-mono text-xs"
                          />
                          <select
                            value={addr?.mask ?? '255.255.255.0'}
                            onChange={(e) => push(setAddress(design, selectedDev.id, port, { mask: e.target.value }))}
                            className="rounded border border-[var(--nq-border)] bg-[var(--nq-bg)] px-1 py-1 nq-mono text-xs"
                          >
                            {MASKS.map((m) => <option key={m}>{m}</option>)}
                          </select>
                        </div>
                      </div>
                    )
                  })}
                  {(selectedDev.kind === 'pc' || selectedDev.kind === 'server') && (
                    <div className="text-xs space-y-1">
                      <span className="font-semibold text-[var(--nq-text-dim)]">{t(L.gateway)}</span>
                      <input
                        value={selectedDev.gateway ?? ''}
                        onChange={(e) => push(setGateway(design, selectedDev.id, e.target.value))}
                        placeholder="e.g. 192.168.1.1"
                        className="w-full rounded border border-[var(--nq-border)] bg-[var(--nq-bg)] px-1.5 py-1 nq-mono text-xs"
                      />
                    </div>
                  )}
                  {/* Links on this device */}
                  {design.links.filter((l) => l.a.device === selectedDev.id || l.b.device === selectedDev.id).map((l) => (
                    <div key={l.id} className="flex items-center justify-between text-xs text-[var(--nq-text-dim)]">
                      <span>{l.a.iface} ↔ {design.devices.find((d) => d.id === (l.a.device === selectedDev.id ? l.b.device : l.a.device))?.name} {l.b.iface}</span>
                      <button onClick={() => push(removeCable(design, l.id))} className="text-[var(--nq-err)] hover:underline">{t(L.removeCable)}</button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="nq-panel rounded-xl p-4 text-center text-xs text-[var(--nq-text-mute)]">
                  {design.devices.length ? 'Tap a device to edit it' : 'Add devices from the toolbar above'}
                </div>
              )}
              {/* Device parts list */}
              {design.devices.length > 0 && (
                <PartsList
                  net={net}
                  layout={design.devices.map((d) => ({
                    id: d.id,
                    x: d.x,
                    y: d.y,
                    type: KIND_MAP[d.kind] as DeviceType,
                  }))}
                />
              )}
            </div>
          )}

          {/* Config tab: CLI terminal */}
          {tab === 'config' && (
            <div className="space-y-3">
              {configDevices.length > 0 ? (
                <>
                  <div className="flex gap-1 flex-wrap">
                    {configDevices.map((d) => (
                      <button
                        key={d.id}
                        onClick={() => { setCliDevice(d.id); setCliLines([]) }}
                        className="nq-focus rounded-lg px-2.5 py-1.5 text-xs font-semibold transition"
                        style={cliDevice === d.id
                          ? { background: 'color-mix(in srgb, var(--nq-beginner) 16%, transparent)', color: 'var(--nq-text)' }
                          : { border: '1px solid var(--nq-border)', color: 'var(--nq-text-dim)' }
                        }
                      >
                        {d.name}
                      </button>
                    ))}
                  </div>
                  {cliDevice && sessRef.current && (
                    <>
                      <div className="text-xs text-[var(--nq-text-mute)]">
                        {t(L.youAre)} <span className="font-bold text-[var(--nq-text)]">{t(MODE_NAME[sessRef.current.mode])}</span>
                      </div>
                      <Terminal
                        session={sessRef.current}
                        lines={cliLines}
                        onRun={handleCli}
                        height={280}
                        placeholder={t(L.typeHere)}
                      />
                      {lastChange && (
                        <div className="nq-panel rounded-xl p-3">
                          <div className="text-xs font-bold text-[var(--nq-text-mute)] mb-1">{t(L.whatHappened)}</div>
                          {lastChange.lines.map((line, i) => (
                            <div key={i} className="text-xs text-[var(--nq-text-dim)]">{rich(t(line))}</div>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                  {!cliDevice && (
                    <div className="nq-panel rounded-xl p-4 text-center text-xs text-[var(--nq-text-mute)]">
                      {t(L.nothingYet)}
                    </div>
                  )}
                </>
              ) : (
                <div className="nq-panel rounded-xl p-4 text-center text-xs text-[var(--nq-text-mute)]">
                  Add a router or switch to configure
                </div>
              )}

              {/* Live tables */}
              {cliDevice && net.get(cliDevice) && (
                <div className="grid gap-3 md:grid-cols-1">
                  {tablesFor(net.get(cliDevice)!, net).map((tb) => (
                    <LiveTable key={tb.id} stepKey={rev} spec={tb.spec} />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Packets tab: Packet Inspector */}
          {tab === 'packets' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-end gap-2">
                <label className="text-xs font-semibold text-[var(--nq-text-dim)]">
                  {t(L.pingFrom)}
                  <select
                    value={pingFrom}
                    onChange={(e) => setPingFrom(e.target.value)}
                    className="mt-0.5 block w-full rounded-lg border border-[var(--nq-border)] bg-[var(--nq-bg)] px-2 py-1.5 text-sm"
                  >
                    <option value="">—</option>
                    {design.devices.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </label>
                <label className="text-xs font-semibold text-[var(--nq-text-dim)]">
                  {t(L.pingTo)}
                  <input
                    value={pingTo}
                    onChange={(e) => setPingTo(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && runPing()}
                    placeholder="10.0.0.1"
                    className="mt-0.5 block w-32 rounded-lg border border-[var(--nq-border)] bg-[var(--nq-bg)] px-2 py-1.5 text-sm nq-mono"
                  />
                </label>
                <button
                  onClick={runPing}
                  disabled={!pingFrom || !pingTo}
                  className="nq-focus rounded-lg px-3 py-1.5 text-sm font-bold text-[var(--nq-on-accent)] transition disabled:opacity-40"
                  style={{ background: 'var(--nq-beginner)' }}
                >
                  {t(L.pingRun)}
                </button>
              </div>
              {pingResult ? <PacketTrace result={pingResult} /> : (
                <div className="nq-panel rounded-xl p-6 text-center text-sm text-[var(--nq-text-mute)]">
                  {t(L.pingEmpty)}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

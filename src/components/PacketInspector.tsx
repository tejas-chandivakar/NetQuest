import { useState } from 'react'
import type { Bi } from '../data/courses'
import type { Hop, Network, PingFailure, PingResult } from '../engine/network'
import { useT } from '../lib/i18n'

const L = {
  title: { gu: 'Packet Inspector', hi: 'Packet Inspector', en: 'Packet Inspector' } as Bi,
  srcIp: { gu: 'Source IP', hi: 'Source IP', en: 'Source IP' } as Bi,
  dstIp: { gu: 'Destination IP', hi: 'Destination IP', en: 'Destination IP' } as Bi,
  hop: { gu: 'Hop', hi: 'Hop', en: 'Hop' } as Bi,
  device: { gu: 'ઉપકરણ', hi: 'Device', en: 'Device' } as Bi,
  inIface: { gu: 'In', hi: 'In', en: 'In' } as Bi,
  outIface: { gu: 'Out', hi: 'Out', en: 'Out' } as Bi,
  nextHop: { gu: 'Next hop', hi: 'Next hop', en: 'Next hop' } as Bi,
  result: { gu: 'પરિણામ', hi: 'परिणाम', en: 'Result' } as Bi,
  success: { gu: 'પહોંચ્યું!', hi: 'पहुँचा!', en: 'Delivered!' } as Bi,
  natNote: { gu: 'NAT: source → ', hi: 'NAT: source → ', en: 'NAT: source → ' } as Bi,
  empty: { gu: 'Ping ચલાવો — packet નો રસ્તો અહીં દેખાશે', hi: 'Ping चलाओ — packet का रास्ता यहाँ दिखेगा', en: 'Run a ping — the packet path will appear here' } as Bi,
  run: { gu: 'Ping ચલાવો', hi: 'Ping चलाओ', en: 'Run ping' } as Bi,
  from: { gu: 'થી', hi: 'से', en: 'From' } as Bi,
  to: { gu: 'સુધી', hi: 'तक', en: 'To' } as Bi,
}

const FAIL_MSG: Record<PingFailure, Bi> = {
  'no-source-ip': { gu: 'Source IP નથી', hi: 'Source IP नहीं है', en: 'No source IP' },
  'no-route': { gu: 'રસ્તો નથી', hi: 'रास्ता नहीं', en: 'No route to host' },
  'arp-fail': { gu: 'ARP નિષ્ફળ', hi: 'ARP fail', en: 'ARP resolution failed' },
  'iface-down': { gu: 'Interface બંધ છે', hi: 'Interface बंद है', en: 'Interface is down' },
  'link-down': { gu: 'Link તૂટેલી છે', hi: 'Link टूटी हुई है', en: 'Link is down' },
  'no-ip-routing': { gu: 'IP routing બંધ', hi: 'IP routing बंद', en: 'IP routing disabled' },
  'acl-denied': { gu: 'ACL એ રોક્યું', hi: 'ACL ने रोका', en: 'Denied by ACL' },
  'ttl-exceeded': { gu: 'TTL ખૂટ્યું', hi: 'TTL ख़त्म', en: 'TTL exceeded' },
  'no-return-path': { gu: 'પાછો રસ્તો નથી', hi: 'वापसी का रास्ता नहीं', en: 'No return path' },
  'unreachable': { gu: 'પહોંચાય એમ નથી', hi: 'पहुँचने का रास्ता नहीं', en: 'Destination unreachable' },
}

function HopRow({ hop, index, isLast, failed, failure }: {
  hop: Hop
  index: number
  isLast: boolean
  failed: boolean
  failure?: PingFailure
}) {
  const t = useT()
  const color = failed && isLast
    ? 'var(--nq-err)'
    : isLast ? 'var(--nq-ok)' : 'var(--nq-text-dim)'

  return (
    <div className="flex items-start gap-3">
      <div className="flex flex-col items-center">
        <div
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold"
          style={{
            background: `color-mix(in srgb, ${color} 16%, transparent)`,
            color,
            border: `1.5px solid ${color}`,
          }}
        >
          {index + 1}
        </div>
        {!isLast && (
          <div className="w-px flex-1 min-h-[24px]" style={{ background: 'var(--nq-border-2)' }} />
        )}
      </div>
      <div className="pb-4 min-w-0 flex-1">
        <div className="font-bold text-sm" style={{ color }}>{hop.deviceName}</div>
        <div className="mt-0.5 flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-[var(--nq-text-dim)]">
          {hop.inIface && (
            <span><span className="text-[var(--nq-text-mute)]">{t(L.inIface)}:</span> {hop.inIface}</span>
          )}
          {hop.outIface && (
            <span><span className="text-[var(--nq-text-mute)]">{t(L.outIface)}:</span> {hop.outIface}</span>
          )}
          {hop.nextHopIp && (
            <span><span className="text-[var(--nq-text-mute)]">{t(L.nextHop)}:</span> {hop.nextHopIp}</span>
          )}
        </div>
        {failed && isLast && failure && (
          <div className="mt-1 text-xs font-semibold" style={{ color: 'var(--nq-err)' }}>
            ✕ {t(FAIL_MSG[failure])}
          </div>
        )}
        {!failed && isLast && (
          <div className="mt-1 text-xs font-semibold" style={{ color: 'var(--nq-ok)' }}>
            ✓ {t(L.success)}
          </div>
        )}
      </div>
    </div>
  )
}

export function PacketTrace({ result }: { result: PingResult }) {
  const t = useT()
  return (
    <div className="nq-panel rounded-xl p-4">
      <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--nq-text-mute)]">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M22 12h-4l-3 9L9 3l-3 9H2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {t(L.title)}
      </div>
      <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-xs">
        {result.sourceIp && (
          <span><span className="text-[var(--nq-text-mute)]">{t(L.srcIp)}:</span> <span className="nq-mono font-semibold">{result.sourceIp}</span></span>
        )}
        <span><span className="text-[var(--nq-text-mute)]">{t(L.dstIp)}:</span> <span className="nq-mono font-semibold">{result.destIp}</span></span>
        {result.translatedSource && (
          <span className="text-[var(--nq-warn)]">{t(L.natNote)}<span className="nq-mono font-semibold">{result.translatedSource}</span></span>
        )}
      </div>
      <div>
        {result.hops.map((hop, i) => (
          <HopRow
            key={`${hop.device}-${i}`}
            hop={hop}
            index={i}
            isLast={i === result.hops.length - 1}
            failed={!result.ok}
            failure={result.failure}
          />
        ))}
      </div>
    </div>
  )
}

export default function PacketInspector({ net, devices }: {
  net: Network
  devices: { id: string; name: string }[]
}) {
  const t = useT()
  const [fromId, setFromId] = useState(devices[0]?.id ?? '')
  const [destIp, setDestIp] = useState('')
  const [result, setResult] = useState<PingResult | null>(null)

  const run = () => {
    if (!fromId || !destIp) return
    setResult(net.ping(fromId, destIp))
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end gap-2">
        <label className="text-xs font-semibold text-[var(--nq-text-dim)]">
          {t(L.from)}
          <select
            value={fromId}
            onChange={(e) => setFromId(e.target.value)}
            className="mt-0.5 block w-full rounded-lg border border-[var(--nq-border)] bg-[var(--nq-bg)] px-2 py-1.5 text-sm"
          >
            {devices.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </label>
        <label className="text-xs font-semibold text-[var(--nq-text-dim)]">
          {t(L.to)} (IP)
          <input
            value={destIp}
            onChange={(e) => setDestIp(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && run()}
            placeholder="10.0.0.1"
            className="mt-0.5 block w-40 rounded-lg border border-[var(--nq-border)] bg-[var(--nq-bg)] px-2 py-1.5 text-sm nq-mono"
          />
        </label>
        <button
          onClick={run}
          disabled={!fromId || !destIp}
          className="nq-focus rounded-lg px-3 py-1.5 text-sm font-bold text-[var(--nq-on-accent)] transition disabled:opacity-40"
          style={{ background: 'var(--nq-beginner)' }}
        >
          {t(L.run)}
        </button>
      </div>
      {result ? <PacketTrace result={result} /> : (
        <div className="nq-panel rounded-xl p-6 text-center text-sm text-[var(--nq-text-mute)]">
          {t(L.empty)}
        </div>
      )}
    </div>
  )
}

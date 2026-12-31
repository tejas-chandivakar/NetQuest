import { useEffect, useState } from 'react'
import { useT } from '../lib/i18n'
import type { Bi } from '../data/courses'
import { ToolFrame, ToolHead, Verdict } from './ToolFrame'

const H = (gu: string, hi: string | undefined, en: string): Bi => ({ gu, hi, en })

interface Port {
  n: number
  speed: 100 | 1000 | 10000
  link: boolean
  activity: boolean
  poe?: number
  poePlus?: boolean
  label?: string
}

interface RackDevice {
  id: string
  u: number
  height: number
  kind: 'router' | 'switch' | 'patch' | 'firewall' | 'ap' | 'server'
  label: string
  model?: string
  ports: Port[]
  poeBudget?: number
}

const L = {
  title: H('Rack View — Port LEDs ane PoE', 'Rack View — Port LEDs और PoE', 'Rack View — Port LEDs and PoE'),
  lead: H(
    'એ જ network, પણ હવે **rack** માં. કયો port જીવતો છે? કયા સ્પીડ પર? PoE કેટલું વપરાયું? Port પર hover કરો.',
    'वही network, पर अब **rack** में। कौन सा port जीवित है? किस speed पर? PoE कितना वापरा? Port पर hover करो।',
    'Same network, now in a **rack**. Which ports are up? At what speed? How much PoE is used? Hover a port.',
  ),
  poeUsed: H('PoE વપરાયું', 'PoE वापरा', 'PoE used'),
  poeOf: H('માંથી', 'में से', 'of'),
  poeOk: H('Budget અંદર છે.', 'Budget के अंदर है।', 'Within budget.'),
  poeOver: H(
    'Budget cross થયું — નવા PoE devices નહીં ચાલે.',
    'Budget cross हो गया — नए PoE devices नहीं चलेंगे।',
    'Budget exceeded — new PoE devices will not power up.',
  ),
  addAp: H('+ AP (15.4W) ઉમેરો', '+ AP (15.4W) जोड़ो', 'Add AP (15.4W)'),
  addPhone: H('+ Phone (6.5W) ઉમેરો', '+ Phone (6.5W) जोड़ो', 'Add Phone (6.5W)'),
  toggleLink: H('Primary uplink toggle', 'Primary uplink toggle', 'Toggle primary uplink'),
  linkDown: H(
    'Uplink gayu — switch access only rhyo.',
    'Uplink गया — switch access-only रह गया।',
    'Uplink dropped — switch is access-only now.',
  ),
  linkUp: H('Uplink ferat chalyu.', 'Uplink फिर से चला।', 'Uplink is back.'),
  legend: H('Legend', 'Legend', 'Legend'),
  up: H('Link up', 'Link up', 'Link up'),
  act: H('Activity', 'Activity', 'Activity'),
  down: H('Link down', 'Link down', 'Link down'),
  poeOn: H('PoE આપે', 'PoE देता है', 'PoE supplied'),
  speed100: H('100 Mbps', '100 Mbps', '100 Mbps'),
  speed1g: H('1 Gbps', '1 Gbps', '1 Gbps'),
  speed10g: H('10 Gbps', '10 Gbps', '10 Gbps'),
}

function speedColor(s: Port['speed'], link: boolean) {
  if (!link) return 'var(--nq-border-2)'
  if (s === 10000) return 'var(--nq-ccnp)'
  if (s === 1000) return 'var(--nq-ok)'
  return 'var(--nq-warn)'
}

function makeInitial(): RackDevice[] {
  return [
    {
      id: 'r1',
      u: 1,
      height: 1,
      kind: 'router',
      label: 'R1',
      model: 'ISR 4331',
      ports: [
        { n: 0, speed: 1000, link: true, activity: true, label: 'Gi0/0 → ISP' },
        { n: 1, speed: 1000, link: true, activity: true, label: 'Gi0/1 → SW1' },
        { n: 2, speed: 1000, link: false, activity: false },
        { n: 3, speed: 1000, link: false, activity: false },
      ],
    },
    {
      id: 'fw',
      u: 2,
      height: 1,
      kind: 'firewall',
      label: 'FW',
      model: 'ASA 5506-X',
      ports: [
        { n: 0, speed: 1000, link: true, activity: true, label: 'outside' },
        { n: 1, speed: 1000, link: true, activity: false, label: 'inside' },
        { n: 2, speed: 1000, link: false, activity: false, label: 'dmz' },
        { n: 3, speed: 100, link: false, activity: false },
      ],
    },
    {
      id: 'sw1',
      u: 3,
      height: 1,
      kind: 'switch',
      label: 'SW1',
      model: 'Catalyst 2960-48TC-PoE',
      poeBudget: 370,
      ports: [
        { n: 0, speed: 1000, link: true, activity: true, label: 'Gi1/0/1 → R1' },
        { n: 1, speed: 10000, link: true, activity: true, label: 'Te1/1/1 → SW2' },
        { n: 2, speed: 1000, link: true, activity: true, poe: 15.4, label: 'AP-01' },
        { n: 3, speed: 100, link: true, activity: true, poe: 6.5, label: 'Phone-01' },
        { n: 4, speed: 1000, link: true, activity: false, label: 'PC-01' },
        { n: 5, speed: 1000, link: true, activity: false, label: 'PC-02' },
        { n: 6, speed: 1000, link: false, activity: false },
        { n: 7, speed: 1000, link: false, activity: false },
        { n: 8, speed: 100, link: true, activity: true, poe: 6.5, label: 'Phone-02' },
        { n: 9, speed: 1000, link: true, activity: true, poe: 15.4, label: 'AP-02' },
        { n: 10, speed: 1000, link: false, activity: false },
        { n: 11, speed: 1000, link: false, activity: false },
      ],
    },
    {
      id: 'sw2',
      u: 4,
      height: 1,
      kind: 'switch',
      label: 'SW2',
      model: 'Catalyst 9300',
      ports: [
        { n: 0, speed: 10000, link: true, activity: true, label: 'Te1/1/1 → SW1' },
        { n: 1, speed: 1000, link: true, activity: false },
        { n: 2, speed: 1000, link: false, activity: false },
        { n: 3, speed: 1000, link: false, activity: false },
      ],
    },
    {
      id: 'pp',
      u: 5,
      height: 1,
      kind: 'patch',
      label: 'Patch Panel 24-port',
      ports: Array.from({ length: 24 }).map((_, i) => ({
        n: i,
        speed: 1000 as const,
        link: i < 8,
        activity: false,
        label: `wall-${i + 1}`,
      })),
    },
    {
      id: 'srv',
      u: 6,
      height: 2,
      kind: 'server',
      label: 'Server-01',
      model: 'Rack server 2U',
      ports: [
        { n: 0, speed: 10000, link: true, activity: true, label: 'eth0' },
        { n: 1, speed: 10000, link: false, activity: false, label: 'eth1 (standby)' },
      ],
    },
  ]
}

function kindColor(k: RackDevice['kind']) {
  if (k === 'router') return 'var(--nq-ok)'
  if (k === 'switch') return 'var(--nq-ccna)'
  if (k === 'firewall') return 'var(--nq-warn)'
  if (k === 'server') return 'var(--nq-beginner)'
  if (k === 'patch') return 'var(--nq-text-mute)'
  return 'var(--nq-ccnp)'
}

function PortLED({ p, onHover }: { p: Port; onHover: (p: Port | null) => void }) {
  const color = speedColor(p.speed, p.link)
  const blink = p.link && p.activity
  return (
    <span
      onMouseEnter={() => onHover(p)}
      onMouseLeave={() => onHover(null)}
      className="relative inline-block"
      style={{ width: 11, height: 11 }}
    >
      <span
        className="absolute inset-0 rounded-[2px] border border-black/40"
        style={{ background: color, boxShadow: p.link ? `0 0 4px ${color}` : 'none' }}
      />
      {blink && (
        <span
          className="absolute inset-[2px] rounded-[1px]"
          style={{ background: '#fff', animation: 'nq-blink 0.5s infinite alternate' }}
        />
      )}
      {p.poe && (
        <span
          className="absolute -top-1 -right-1 rounded-full"
          style={{ width: 4, height: 4, background: 'var(--nq-ccnp)' }}
        />
      )}
    </span>
  )
}

export function RackView() {
  const t = useT()
  const [devices, setDevices] = useState<RackDevice[]>(makeInitial)
  const [hover, setHover] = useState<Port | null>(null)
  const [uplinkUp, setUplinkUp] = useState(true)
  const [poeExtras, setPoeExtras] = useState<Port[]>([])

  useEffect(() => {
    // live-blink pulse
    const iv = setInterval(() => setDevices((d) => [...d]), 600)
    return () => clearInterval(iv)
  }, [])

  const sw1 = devices.find((d) => d.id === 'sw1')!
  const baseWatts = sw1.ports.reduce((s, p) => s + (p.link && p.poe ? p.poe : 0), 0)
  const extraWatts = poeExtras.reduce((s, p) => s + (p.poe ?? 0), 0)
  const usedWatts = baseWatts + extraWatts
  const budget = sw1.poeBudget ?? 0
  const over = usedWatts > budget

  function toggleUplink() {
    setDevices((ds) =>
      ds.map((d) =>
        d.id === 'sw1'
          ? {
              ...d,
              ports: d.ports.map((p) =>
                p.n === 0 ? { ...p, link: !uplinkUp, activity: !uplinkUp } : p,
              ),
            }
          : d,
      ),
    )
    setUplinkUp((v) => !v)
  }

  function addPoe(watts: number, label: string) {
    setPoeExtras((xs) => [
      ...xs,
      { n: 100 + xs.length, speed: 1000, link: !over, activity: true, poe: watts, label },
    ])
  }

  return (
    <ToolFrame
      title={L.title}
      lead={L.lead}
      onReset={() => {
        setDevices(makeInitial())
        setUplinkUp(true)
        setPoeExtras([])
      }}
    >
      <style>{`@keyframes nq-blink{from{opacity:.25}to{opacity:1}}`}</style>
      <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-4">
        {/* Rack */}
        <div className="rounded-xl border-2 border-[var(--nq-border)] bg-[var(--nq-surface)] p-3">
          <div className="space-y-2">
            {devices.map((d) => (
              <div
                key={d.id}
                className="rounded-lg border border-[var(--nq-border)] px-3 py-2"
                style={{
                  background: 'var(--nq-panel)',
                  borderLeft: `3px solid ${kindColor(d.kind)}`,
                  minHeight: d.height * 44,
                }}
              >
                <div className="flex items-center gap-2 text-xs">
                  <span
                    className="nq-mono rounded px-1.5 py-0.5 font-bold"
                    style={{ background: kindColor(d.kind), color: 'white' }}
                  >
                    {d.height}U
                  </span>
                  <span className="font-bold">{d.label}</span>
                  {d.model && <span className="text-[var(--nq-text-mute)]">· {d.model}</span>}
                  {d.poeBudget && (
                    <span className="ml-auto nq-mono text-[10px] text-[var(--nq-text-mute)]">
                      PoE {usedWatts.toFixed(1)}/{budget}W
                    </span>
                  )}
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-1">
                  {d.ports.map((p) => (
                    <PortLED key={p.n} p={p} onHover={setHover} />
                  ))}
                  {d.id === 'sw1' &&
                    poeExtras.map((p) => <PortLED key={p.n} p={p} onHover={setHover} />)}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Side panel */}
        <div className="space-y-3">
          <div className="nq-panel p-4">
            <ToolHead>{t(L.legend)}</ToolHead>
            <div className="mt-2 grid gap-1.5 text-xs">
              <div className="flex items-center gap-2">
                <span className="inline-block" style={{ width: 11, height: 11, background: 'var(--nq-ok)', border: '1px solid #000' }} />
                <span>{t(L.speed1g)} — {t(L.up)}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-block" style={{ width: 11, height: 11, background: 'var(--nq-ccnp)', border: '1px solid #000' }} />
                <span>{t(L.speed10g)}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-block" style={{ width: 11, height: 11, background: 'var(--nq-warn)', border: '1px solid #000' }} />
                <span>{t(L.speed100)}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-block" style={{ width: 11, height: 11, background: 'var(--nq-border-2)', border: '1px solid #000' }} />
                <span>{t(L.down)}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="relative inline-block" style={{ width: 11, height: 11 }}>
                  <span className="absolute inset-0 rounded-[2px]" style={{ background: 'var(--nq-ok)', border: '1px solid #000' }} />
                  <span className="absolute -top-1 -right-1 rounded-full" style={{ width: 4, height: 4, background: 'var(--nq-ccnp)' }} />
                </span>
                <span>{t(L.poeOn)}</span>
              </div>
            </div>
          </div>

          <div className="nq-panel p-4">
            <ToolHead>{t(L.poeUsed)}</ToolHead>
            <div className="mt-2 text-xs">
              <div className="flex items-center justify-between font-mono">
                <span className={over ? 'text-[var(--nq-warn)]' : ''}>
                  {usedWatts.toFixed(1)}W
                </span>
                <span className="text-[var(--nq-text-mute)]">
                  {t(L.poeOf)} {budget}W
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[var(--nq-surface)]">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${Math.min(100, (usedWatts / budget) * 100)}%`,
                    background: over ? 'var(--nq-warn)' : 'var(--nq-ok)',
                  }}
                />
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  onClick={() => addPoe(15.4, `extra-AP-${poeExtras.length + 1}`)}
                  className="rounded-lg border border-[var(--nq-border-2)] px-2.5 py-1 text-[11px] font-semibold"
                >
                  {t(L.addAp)}
                </button>
                <button
                  onClick={() => addPoe(6.5, `extra-Phone-${poeExtras.length + 1}`)}
                  className="rounded-lg border border-[var(--nq-border-2)] px-2.5 py-1 text-[11px] font-semibold"
                >
                  {t(L.addPhone)}
                </button>
              </div>
            </div>
            <Verdict tone={over ? 'miss' : 'ok'}>{t(over ? L.poeOver : L.poeOk)}</Verdict>
          </div>

          <div className="nq-panel p-4">
            <ToolHead>Port</ToolHead>
            {hover ? (
              <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs">
                <dt className="text-[var(--nq-text-mute)]">Label:</dt>
                <dd className="font-semibold">{hover.label ?? `port ${hover.n + 1}`}</dd>
                <dt className="text-[var(--nq-text-mute)]">Speed:</dt>
                <dd className="font-mono">{hover.speed >= 1000 ? `${hover.speed / 1000} Gbps` : `${hover.speed} Mbps`}</dd>
                <dt className="text-[var(--nq-text-mute)]">Link:</dt>
                <dd>{hover.link ? 'up' : 'down'}</dd>
                {hover.poe && (
                  <>
                    <dt className="text-[var(--nq-text-mute)]">PoE:</dt>
                    <dd>{hover.poe}W</dd>
                  </>
                )}
              </dl>
            ) : (
              <p className="mt-2 text-xs text-[var(--nq-text-mute)]">
                Hover any port LED.
              </p>
            )}
          </div>

          <button
            onClick={toggleUplink}
            className="w-full rounded-lg border-2 border-[var(--nq-border)] px-3 py-2 text-xs font-bold"
          >
            {t(L.toggleLink)}
          </button>
          <Verdict tone={uplinkUp ? 'ok' : 'miss'}>{t(uplinkUp ? L.linkUp : L.linkDown)}</Verdict>
        </div>
      </div>
    </ToolFrame>
  )
}

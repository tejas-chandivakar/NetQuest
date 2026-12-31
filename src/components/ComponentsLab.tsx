import { useState } from 'react'
import { useT } from '../lib/i18n'
import type { Bi } from '../data/courses'
import { ToolFrame, ToolHead, Verdict } from './ToolFrame'
import Topology, { type NodeSpec, type LinkSpec, type PacketSpec } from './Topology'

const H = (gu: string, hi: string | undefined, en: string): Bi => ({ gu, hi, en })

type DeviceKind = 'hub' | 'switch' | 'router'

interface DeviceInfo {
  kind: DeviceKind
  label: Bi
  layer: Bi
  forwards: Bi
  collisionDomains: Bi
  broadcastDomains: Bi
}

const DEVICES: DeviceInfo[] = [
  {
    kind: 'hub',
    label: H('Hub', 'Hub', 'Hub'),
    layer: H('Layer 1', 'Layer 1', 'Layer 1'),
    forwards: H(
      'દરેક port પર એ જ signal મોકલે — કોઈ decision નહીં.',
      'हर port पर वही signal भेजता है — कोई decision नहीं।',
      'Repeats the same signal on every port — no decision.',
    ),
    collisionDomains: H('1 (badhu ek j)', '1 (सब एक ही)', '1 (all one)'),
    broadcastDomains: H('1', '1', '1'),
  },
  {
    kind: 'switch',
    label: H('Switch', 'Switch', 'Switch'),
    layer: H('Layer 2', 'Layer 2', 'Layer 2'),
    forwards: H(
      'MAC table jo e, pachi faqt saachi port par mokale.',
      'MAC table देखकर सिर्फ सही port पर भेजता है।',
      'Looks up the MAC table and forwards only out the right port.',
    ),
    collisionDomains: H('દરેક port = અલગ', 'हर port = अलग', 'One per port'),
    broadcastDomains: H('1 (VLAN દીઠ)', '1 (per VLAN)', '1 (per VLAN)'),
  },
  {
    kind: 'router',
    label: H('Router', 'Router', 'Router'),
    layer: H('Layer 3', 'Layer 3', 'Layer 3'),
    forwards: H(
      'IP sarnaamu jo e, routing table pachhi path chune che.',
      'IP पता देखकर routing table से रास्ता चुनता है।',
      'Reads the IP, picks a path from the routing table.',
    ),
    collisionDomains: H('દરેક interface = અલગ', 'हर interface = अलग', 'One per interface'),
    broadcastDomains: H('દરેક interface = અલગ', 'हर interface = अलग', 'One per interface'),
  },
]

const L = {
  title: H('Hub vs Switch vs Router', 'Hub vs Switch vs Router', 'Hub vs Switch vs Router'),
  lead: H(
    'એ જ 3 PC, એ જ ping — ત્રણ અલગ device પર ચલાવો. કોણ કોને મળે છે? કોણ unnecessary રીતે સાંભળે છે?',
    'वही 3 PC, वही ping — तीन अलग device पर चलाओ। कौन किसे मिलता है? कौन बेकार में सुनता है?',
    'Same 3 PCs, same ping — run it through three different devices. Who hears what they should? Who overhears unnecessarily?',
  ),
  send: H('PC1 → PC2 ping મોકલો', 'PC1 → PC2 ping भेजो', 'Send PC1 → PC2 ping'),
  broadcast: H('Broadcast મોકલો (ARP જેવું)', 'Broadcast भेजो (ARP जैसा)', 'Send a broadcast (like ARP)'),
  reset: H('ફરી શરૂ', 'फिर से शुरू', 'Start again'),
  layer: H('Layer', 'Layer', 'Layer'),
  forwards: H('કેવી રીતે forward કરે', 'कैसे forward करता है', 'How it forwards'),
  collision: H('Collision domain', 'Collision domain', 'Collision domains'),
  broadcastDom: H('Broadcast domain', 'Broadcast domain', 'Broadcast domains'),
  statusIdle: H('Device પસંદ કરો અને traffic મોકલો.', 'Device चुनो और traffic भेजो।', 'Pick a device and send traffic.'),
  hubExplain: H(
    'Hub દરેક PC પર packet મોકલે — PC3 ને પણ મળ્યું, જો કે એના માટે નહોતું. એક સાથે બે બોલે તો collision થાય.',
    'Hub हर PC पर packet भेजता है — PC3 को भी मिला, हालांकि उसके लिए नहीं था। एक साथ दो बोलें तो collision।',
    'The hub sent the packet to every PC — PC3 heard it too, though it was not for them. Two talking at once → collision.',
  ),
  switchExplain: H(
    'Switch એ MAC table જોઈને **ફક્ત PC2** પર forward કર્યું. PC3 એ કંઈ સાંભળ્યું જ નહીં.',
    'Switch ने MAC table देखकर **सिर्फ PC2** पर forward किया। PC3 ने कुछ सुना ही नहीं।',
    'The switch looked up the MAC table and forwarded **only to PC2**. PC3 heard nothing.',
  ),
  routerExplain: H(
    'Router 3 અલગ network વચ્ચે routing કરે છે — broadcast આગળ નથી જતો.',
    'Router 3 अलग networks के बीच routing करता है — broadcast आगे नहीं जाता।',
    'The router routes between 3 separate networks — broadcasts do not cross it.',
  ),
  broadcastHub: H(
    'Broadcast બધા PC સુધી પહોંચ્યું — hub નીચેના બધા એક broadcast domain માં છે.',
    'Broadcast सभी PC तक पहुंचा — hub के नीचे सब एक broadcast domain में हैं।',
    'The broadcast reached every PC — everyone under a hub is in one broadcast domain.',
  ),
  broadcastSwitch: H(
    'Switch broadcast ને બધા port પર forward કરે — એક VLAN = એક broadcast domain.',
    'Switch broadcast को हर port पर भेजता है — एक VLAN = एक broadcast domain।',
    'A switch floods the broadcast out every port — one VLAN = one broadcast domain.',
  ),
  broadcastRouter: H(
    'Router broadcast ને **રોકી રાખે** — PC2 અને PC3 સુધી ન પહોંચ્યું.',
    'Router broadcast को **रोक देता है** — PC2 और PC3 तक नहीं पहुंचा।',
    'The router **blocks** the broadcast — it never reached PC2 or PC3.',
  ),
}

type Mode = 'idle' | 'unicast' | 'broadcast'

const BEG = 'var(--nq-beginner)'
const CCNA = 'var(--nq-ccna)'
const WARN = 'var(--nq-warn)'
const OK = 'var(--nq-ok)'

function buildScene(kind: DeviceKind, mode: Mode, tick: number) {
  const isHub = kind === 'hub'
  const isRouter = kind === 'router'
  const centerType = isRouter ? 'router' : 'switch'
  const centerLabel = isHub ? 'HUB' : isRouter ? 'R1' : 'SW1'

  const sub1 = isRouter ? '10.1.0.5' : 'PC1'
  const sub2 = isRouter ? '10.2.0.5' : 'PC2'
  const sub3 = isRouter ? '10.3.0.5' : 'PC3'

  const nodes: NodeSpec[] = [
    { id: 'c', x: 400, y: 200, type: centerType, label: centerLabel, accent: isHub ? WARN : isRouter ? OK : CCNA, pulse: mode !== 'idle' },
    { id: 'pc1', x: 150, y: 100, type: 'pc', label: sub1, sub: isRouter ? 'net1' : undefined, accent: BEG },
    { id: 'pc2', x: 650, y: 100, type: 'pc', label: sub2, sub: isRouter ? 'net2' : undefined, accent: BEG },
    { id: 'pc3', x: 400, y: 340, type: 'pc', label: sub3, sub: isRouter ? 'net3' : undefined, accent: BEG },
  ]
  const links: LinkSpec[] = [
    { id: 'l1', from: 'pc1', to: 'c', state: 'up' },
    { id: 'l2', from: 'c', to: 'pc2', state: 'up' },
    { id: 'l3', from: 'c', to: 'pc3', state: 'up' },
  ]
  const packets: PacketSpec[] = []
  if (mode !== 'idle') {
    const t = Math.min(1, tick / 60)
    const t2 = Math.max(0, Math.min(1, (tick - 30) / 60))
    const color = mode === 'broadcast' ? 'var(--nq-pkt-ctrl)' : 'var(--nq-pkt-data)'
    packets.push({ id: 'p0', from: 'pc1', to: 'c', t, color, label: mode === 'broadcast' ? 'BCAST' : '→ PC2' })
    if (t2 > 0) {
      if (isHub || mode === 'broadcast') {
        packets.push({ id: 'p1', from: 'c', to: 'pc2', t: t2, color, label: isHub ? 'copy' : 'BCAST' })
        if (!isRouter || mode !== 'broadcast') {
          packets.push({ id: 'p2', from: 'c', to: 'pc3', t: t2, color, label: isHub ? 'copy (unwanted)' : 'BCAST' })
        }
      } else {
        packets.push({ id: 'p1', from: 'c', to: 'pc2', t: t2, color, label: '→ PC2' })
      }
    }
  }
  return { nodes, links, packets }
}

export function ComponentsLab() {
  const t = useT()
  const [kind, setKind] = useState<DeviceKind>('hub')
  const [mode, setMode] = useState<Mode>('idle')
  const [tick, setTick] = useState(0)

  const info = DEVICES.find((d) => d.kind === kind)!

  function play(m: Mode) {
    setMode(m)
    setTick(0)
    let n = 0
    const iv = setInterval(() => {
      n += 2
      setTick(n)
      if (n >= 90) clearInterval(iv)
    }, 40)
  }

  const scene = buildScene(kind, mode, tick)

  const explain =
    mode === 'idle'
      ? null
      : mode === 'unicast'
        ? kind === 'hub'
          ? L.hubExplain
          : kind === 'switch'
            ? L.switchExplain
            : L.routerExplain
        : kind === 'hub'
          ? L.broadcastHub
          : kind === 'switch'
            ? L.broadcastSwitch
            : L.broadcastRouter

  return (
    <ToolFrame
      title={L.title}
      lead={L.lead}
      onReset={() => {
        setMode('idle')
        setTick(0)
      }}
      resetLabel={L.reset}
      status={
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {DEVICES.map((d) => (
            <button
              key={d.kind}
              onClick={() => {
                setKind(d.kind)
                setMode('idle')
                setTick(0)
              }}
              className={`rounded-lg border-2 px-3 py-1.5 font-semibold transition ${
                kind === d.kind
                  ? 'bg-[var(--nq-panel-2)] text-[var(--nq-text)]'
                  : 'border-[var(--nq-border)] text-[var(--nq-text-mute)]'
              }`}
              style={
                kind === d.kind
                  ? { borderColor: d.kind === 'hub' ? WARN : d.kind === 'switch' ? CCNA : OK }
                  : undefined
              }
            >
              {t(d.label)}
            </button>
          ))}
        </div>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-4">
        <div>
          <Topology nodes={scene.nodes} links={scene.links} packets={scene.packets} width={800} height={420} />
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              onClick={() => play('unicast')}
              className="nq-focus rounded-full bg-[var(--nq-beginner)] px-4 py-2 text-xs font-bold text-white"
            >
              {t(L.send)}
            </button>
            <button
              onClick={() => play('broadcast')}
              className="nq-focus rounded-full bg-[var(--nq-warn)] px-4 py-2 text-xs font-bold text-white"
            >
              {t(L.broadcast)}
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <div className="nq-panel p-4">
            <ToolHead>{t(info.label)}</ToolHead>
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-xs">
              <dt className="text-[var(--nq-text-mute)]">{t(L.layer)}:</dt>
              <dd className="font-semibold">{t(info.layer)}</dd>
              <dt className="text-[var(--nq-text-mute)]">{t(L.forwards)}:</dt>
              <dd>{t(info.forwards)}</dd>
              <dt className="text-[var(--nq-text-mute)]">{t(L.collision)}:</dt>
              <dd className="font-semibold">{t(info.collisionDomains)}</dd>
              <dt className="text-[var(--nq-text-mute)]">{t(L.broadcastDom)}:</dt>
              <dd className="font-semibold">{t(info.broadcastDomains)}</dd>
            </dl>
          </div>

          {explain ? (
            <Verdict tone={kind === 'hub' && mode === 'unicast' ? 'miss' : 'ok'}>
              {t(explain)}
            </Verdict>
          ) : (
            <p className="text-sm text-[var(--nq-text-mute)]">{t(L.statusIdle)}</p>
          )}
        </div>
      </div>
    </ToolFrame>
  )
}

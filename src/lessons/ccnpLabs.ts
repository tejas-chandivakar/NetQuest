import type { ConfigureSpec } from '../components/ConfigureStage'
import type { BreakSpec } from '../components/BreakStage'
import { Network } from '../engine/network'

const H = (gu: string, hi: string | undefined, en: string) => ({ gu, hi, en })

function addr(n: Network, id: string, ifn: string, ip: string, mask: string) {
  const i = n.get(id)!.iface(ifn)!
  i.ip = ip
  i.mask = mask
  i.shutdown = false
}

function pc(n: Network, id: string, name: string, ip: string, mask: string, gw: string) {
  n.addDevice({ id, name, kind: 'pc', ifaces: ['e0'] })
  const i = n.get(id)!.iface('e0')!
  i.ip = ip
  i.mask = mask
  n.get(id)!.defaultGateway = gw
}

/* ═══════════════════════════════════════════════════════════════════════════
   p2l2 — OSPF Multi-Area
   ═══════════════════════════════════════════════════════════════════════════ */

function ospfMultiAreaLab() {
  const n = new Network()
  n.addDevice({ id: 'abr', name: 'ABR', kind: 'router', ifaces: ['Gi0/0', 'Gi0/1', 'Gi0/2'] })
  n.addDevice({ id: 'r0', name: 'R0', kind: 'router', ifaces: ['Gi0/0', 'Gi0/1'] })
  n.addDevice({ id: 'r1', name: 'R1', kind: 'router', ifaces: ['Gi0/0', 'Gi0/1'] })
  pc(n, 'pc0', 'PC0', '10.0.0.10', '255.255.255.0', '10.0.0.1')
  pc(n, 'pc1', 'PC1', '10.1.1.10', '255.255.255.0', '10.1.1.1')

  n.connect('pc0', 'e0', 'r0', 'Gi0/1')
  n.connect('r0', 'Gi0/0', 'abr', 'Gi0/0')
  n.connect('abr', 'Gi0/1', 'r1', 'Gi0/0')
  n.connect('r1', 'Gi0/1', 'pc1', 'e0')

  addr(n, 'r0', 'Gi0/1', '10.0.0.1', '255.255.255.0')
  addr(n, 'r0', 'Gi0/0', '172.16.0.1', '255.255.255.252')
  addr(n, 'abr', 'Gi0/0', '172.16.0.2', '255.255.255.252')
  addr(n, 'abr', 'Gi0/1', '172.16.1.1', '255.255.255.252')
  addr(n, 'r1', 'Gi0/0', '172.16.1.2', '255.255.255.252')
  addr(n, 'r1', 'Gi0/1', '10.1.1.1', '255.255.255.0')
  return n
}

const OSPF_MA_LAYOUT = [
  { id: 'pc0', x: 60, y: 150, type: 'pc' as const, accent: 'var(--nq-beginner)' },
  { id: 'r0', x: 220, y: 150, type: 'router' as const },
  { id: 'abr', x: 440, y: 150, type: 'router' as const },
  { id: 'r1', x: 660, y: 150, type: 'router' as const },
  { id: 'pc1', x: 830, y: 150, type: 'pc' as const, accent: 'var(--nq-ccnp)' },
]

export const p2l2Config: ConfigureSpec = {
  build: ospfMultiAreaLab,
  layout: OSPF_MA_LAYOUT,
  terminals: ['r0', 'abr', 'r1'],
  viewBox: { w: 920, h: 310 },
  tasks: [
    {
      id: 'area1',
      instruction: H('R0 પર OSPF process 1 ચાલુ કરો — 10.0.0.0/24 ને area 1 માં અને 172.16.0.0/30 ને area 0 માં', 'R0 पर OSPF process 1 चालू करो — 10.0.0.0/24 को area 1 में और 172.16.0.0/30 को area 0 में', 'Start OSPF process 1 on R0 — put 10.0.0.0/24 in area 1 and 172.16.0.0/30 in area 0'),
      why: H('Multi-area OSPF માં backbone (area 0) બધા area ને જોડે છે. R0 ના LAN network area 1 માં છે, પણ ABR સાથે જોડતી link area 0 (backbone) માં.', 'Multi-area OSPF में backbone (area 0) सभी areas को जोड़ता है। R0 का LAN network area 1 में है, पर ABR से जोड़ने वाली link area 0 (backbone) में।', 'In multi-area OSPF the backbone (area 0) connects all areas. R0\'s LAN lives in area 1, but the link to the ABR sits in area 0.'),
      hints: [
        H('area 0 backbone છે — બધા areas એની સાથે જોડાવા જોઈએ.', 'area 0 backbone है — सभी areas इससे जुड़ने चाहिए।', 'Area 0 is the backbone — every other area must connect to it.'),
        H('router ospf 1 → network <ip> <wildcard> area <n>', 'router ospf 1 → network <ip> <wildcard> area <n>', 'router ospf 1 → network <ip> <wildcard> area <n>'),
        H('enable\nconf t\nrouter ospf 1\nnetwork 10.0.0.0 0.0.0.255 area 1\nnetwork 172.16.0.0 0.0.0.3 area 0', 'enable\nconf t\nrouter ospf 1\nnetwork 10.0.0.0 0.0.0.255 area 1\nnetwork 172.16.0.0 0.0.0.3 area 0', 'enable\nconf t\nrouter ospf 1\nnetwork 10.0.0.0 0.0.0.255 area 1\nnetwork 172.16.0.0 0.0.0.3 area 0'),
      ],
      check: (n) => {
        const nets = n.get('r0')?.ospf?.networks ?? []
        return nets.some(x => x.area === 1) && nets.some(x => x.area === 0)
      },
      done: H('R0 area 0 અને area 1 બંનેમાં છે', 'R0 area 0 और area 1 दोनों में है', 'R0 is in both area 0 and area 1'),
    },
    {
      id: 'abr',
      instruction: H('ABR પર OSPF ચાલુ કરો — બંને links area 0 માં', 'ABR पर OSPF चालू करो — दोनों links area 0 में', 'Start OSPF on ABR — both links in area 0'),
      why: H('ABR (Area Border Router) area 0 ની backbone ધરી છે. એ બંને બાજુ area 0 માં હોવાથી બધા area ના routes જુએ છે.', 'ABR (Area Border Router) area 0 की backbone धुरी है। वह दोनों तरफ़ area 0 में होने से सभी area के routes देखता है।', 'The ABR is the backbone pivot. With both sides in area 0, it sees routes from every area.'),
      hints: [
        H('ABR tab પર જાઓ.', 'ABR tab पर जाओ।', 'Switch to the ABR tab.'),
        H('router ospf 1 → network <ip> <wildcard> area 0', 'router ospf 1 → network <ip> <wildcard> area 0', 'router ospf 1 → network <ip> <wildcard> area 0'),
        H('enable\nconf t\nrouter ospf 1\nnetwork 172.16.0.0 0.0.0.3 area 0\nnetwork 172.16.1.0 0.0.0.3 area 0', 'enable\nconf t\nrouter ospf 1\nnetwork 172.16.0.0 0.0.0.3 area 0\nnetwork 172.16.1.0 0.0.0.3 area 0', 'enable\nconf t\nrouter ospf 1\nnetwork 172.16.0.0 0.0.0.3 area 0\nnetwork 172.16.1.0 0.0.0.3 area 0'),
      ],
      check: (n) => (n.get('abr')?.ospf?.networks.length ?? 0) >= 2,
      done: H('ABR backbone માં છે', 'ABR backbone में है', 'ABR is in the backbone'),
    },
    {
      id: 'area2',
      instruction: H('R1 પર OSPF ચાલુ કરો — 10.1.1.0/24 ને area 2 માં અને ABR link ને area 0 માં', 'R1 पर OSPF चालू करो — 10.1.1.0/24 को area 2 में और ABR link को area 0 में', 'Start OSPF on R1 — put 10.1.1.0/24 in area 2 and the ABR link in area 0'),
      hints: [
        H('R1 tab પર જાઓ.', 'R1 tab पर जाओ।', 'Switch to the R1 tab.'),
        H('ABR link area 0, LAN area 2.', 'ABR link area 0, LAN area 2।', 'ABR link in area 0, LAN in area 2.'),
        H('enable\nconf t\nrouter ospf 1\nnetwork 172.16.1.0 0.0.0.3 area 0\nnetwork 10.1.1.0 0.0.0.255 area 2', 'enable\nconf t\nrouter ospf 1\nnetwork 172.16.1.0 0.0.0.3 area 0\nnetwork 10.1.1.0 0.0.0.255 area 2', 'enable\nconf t\nrouter ospf 1\nnetwork 172.16.1.0 0.0.0.3 area 0\nnetwork 10.1.1.0 0.0.0.255 area 2'),
      ],
      check: (n) => {
        const nets = n.get('r1')?.ospf?.networks ?? []
        return nets.some(x => x.area === 2) && nets.some(x => x.area === 0)
      },
      done: H('R1 area 0 અને area 2 માં છે', 'R1 area 0 और area 2 में है', 'R1 is in area 0 and area 2'),
    },
    {
      id: 'verify',
      instruction: H('R0 પરથી PC1 (10.1.1.10) ને ping કરી ખાતરી કરો કે cross-area routing ચાલે છે', 'R0 से PC1 (10.1.1.10) को ping करके पुष्टि करो कि cross-area routing चल रहा है', 'From R0, ping PC1 (10.1.1.10) to confirm cross-area routing works'),
      why: H('Area 1 નો route ABR વાટે area 0 ક્રોસ કરી area 2 સુધી પહોંચે — routing table માં IA (inter-area) entry.', 'Area 1 का route ABR से होकर area 0 पार करके area 2 तक पहुँचता है — routing table में IA (inter-area) entry।', 'The route from area 1 crosses area 0 via the ABR to reach area 2 — an IA (inter-area) entry in the routing table.'),
      hints: [
        H('R0 tab → show ip route', 'R0 tab → show ip route', 'R0 tab → show ip route'),
        H('O IA routes દેખાય તો routing ચાલે છે', 'O IA routes दिखें तो routing चल रहा है', 'O IA routes in the table mean inter-area routing works'),
        H('end\nping 10.1.1.10', 'end\nping 10.1.1.10', 'end\nping 10.1.1.10'),
      ],
      check: (n) => n.ping('r0', '10.1.1.10').ok,
      done: H('Cross-area ping સફળ — OSPF multi-area ચાલે છે', 'Cross-area ping सफल — OSPF multi-area चल रहा है', 'Cross-area ping works — OSPF multi-area is live'),
    },
  ],
  success: H('OSPF ત્રણ areas માં ચાલે છે: area 1, area 0 (backbone), area 2. ABR area 0 ની ધરી છે — એ inter-area routes સમરી કરીને પસાર કરે છે. "show ip ospf" અને "show ip route" માં O IA entries જુઓ.', 'OSPF तीन areas में चल रहा है: area 1, area 0 (backbone), area 2. ABR area 0 की धुरी है — यह inter-area routes summary करके पास करता है। "show ip ospf" और "show ip route" में O IA entries देखो।', 'OSPF is running across three areas: area 1, area 0 (backbone), and area 2. The ABR sits at the core of area 0, summarising inter-area routes. Check "show ip ospf" and "show ip route" for O IA entries.'),
}

/* ───────── p2l2 Break-it ───────── */

function ospfMultiAreaWorking() {
  const n = ospfMultiAreaLab()
  n.get('r0')!.ospf = { pid: 1, networks: [{ ip: '10.0.0.0', wildcard: '0.0.0.255', area: 1 }, { ip: '172.16.0.0', wildcard: '0.0.0.3', area: 0 }], passive: [], referenceBandwidth: 100_000 }
  n.get('abr')!.ospf = { pid: 1, networks: [{ ip: '172.16.0.0', wildcard: '0.0.0.3', area: 0 }, { ip: '172.16.1.0', wildcard: '0.0.0.3', area: 0 }], passive: [], referenceBandwidth: 100_000 }
  n.get('r1')!.ospf = { pid: 1, networks: [{ ip: '172.16.1.0', wildcard: '0.0.0.3', area: 0 }, { ip: '10.1.1.0', wildcard: '0.0.0.255', area: 2 }], passive: [], referenceBandwidth: 100_000 }
  n.get('r0')!.ipRouting = true
  n.get('abr')!.ipRouting = true
  n.get('r1')!.ipRouting = true
  return n
}

export const p2l2Break: BreakSpec = {
  build: ospfMultiAreaWorking,
  layout: OSPF_MA_LAYOUT,
  viewBox: { w: 920, h: 310 },
  intro: {
    gu: 'ત્રણ area ના OSPF network માં PC0 થી PC1 સુધી ping ચાલે છે. હવે એક-એક વસ્તુ બગાડો — area mismatch, interface shutdown, gateway ખોટું — અને જુઓ traffic ક્યાં તૂટે.',
    hi: 'तीन area के OSPF network में PC0 से PC1 तक ping चल रहा है। अब एक-एक चीज़ बिगाड़ो — area mismatch, interface shutdown, gateway ग़लत — और देखो traffic कहां टूटता है।',
    en: 'The three-area OSPF network pings end to end. Break one thing at a time — area mismatch, interface shutdown, wrong gateway — and see where traffic stops.',
  },
  probes: [
    { id: 'p0-p1', from: 'pc0', to: 'pc1', destIp: '10.1.1.10', label: H('PC0 → PC1', 'PC0 → PC1', 'PC0 → PC1') },
  ],
  actions: [
    {
      id: 'area-mismatch',
      label: H('R0 ના backbone link ને area 1 માં મૂકો', 'R0 की backbone link को area 1 में डालो', 'Move R0 backbone link to area 1'),
      explain: { gu: 'R0 અને ABR ના area number મેળ ખાતા ન હોય તો adjacency ન બને.', hi: 'R0 और ABR का area number मेल न खाए तो adjacency नहीं बनती।', en: 'If R0 and ABR disagree on the area number, adjacency will not form.' },
      expect: { gu: 'R0 ને ABR સાથે adjacency તૂટી — area mismatch.', hi: 'R0 की ABR से adjacency टूट गई — area mismatch।', en: 'R0 lost adjacency with ABR — area mismatch.' },
      apply: (n) => { const nets = n.get('r0')!.ospf!.networks; const idx = nets.findIndex(x => x.ip === '172.16.0.0'); if (idx >= 0) nets[idx].area = 1; n.rev++ },
      revert: (n) => { const nets = n.get('r0')!.ospf!.networks; const idx = nets.findIndex(x => x.ip === '172.16.0.0'); if (idx >= 0) nets[idx].area = 0; n.rev++ },
    },
    {
      id: 'shut-abr',
      label: H('ABR ના Gi0/1 ને shutdown', 'ABR के Gi0/1 को shutdown', 'Shut ABR Gi0/1'),
      explain: { gu: 'ABR ની R1 તરફની link બંધ થઈ — area 2 disconnect.', hi: 'ABR की R1 वाली link बंद हुई — area 2 disconnect।', en: 'ABR\'s link to R1 goes down — area 2 disconnects.' },
      expect: { gu: 'Area 2 ના routes ટેબલમાંથી ગયા.', hi: 'Area 2 के routes table से गए।', en: 'Area 2 routes disappeared from the table.' },
      apply: (n) => { n.get('abr')!.iface('Gi0/1')!.shutdown = true; n.rev++ },
      revert: (n) => { n.get('abr')!.iface('Gi0/1')!.shutdown = false; n.rev++ },
    },
    {
      id: 'wrong-gw',
      label: H('PC1 નો gateway ખોટો કરો', 'PC1 का gateway ग़लत करो', 'Set wrong gateway on PC1'),
      explain: { gu: 'PC1 ને 10.1.1.99 gateway — જે ખરેખર કોઈ device નથી.', hi: 'PC1 को 10.1.1.99 gateway — जो कोई device नहीं है।', en: 'PC1 uses 10.1.1.99 as gateway — which does not exist.' },
      expect: { gu: 'PC1 ને return path નથી — ping one-way fail.', hi: 'PC1 को return path नहीं — ping one-way fail।', en: 'PC1 has no return path — one-way ping failure.' },
      apply: (n) => { n.get('pc1')!.defaultGateway = '10.1.1.99'; n.rev++ },
      revert: (n) => { n.get('pc1')!.defaultGateway = '10.1.1.1'; n.rev++ },
    },
  ],
}

/* ═══════════════════════════════════════════════════════════════════════════
   p2l3 — EIGRP Deep Dive
   ═══════════════════════════════════════════════════════════════════════════ */

function eigrpLab() {
  const n = new Network()
  n.addDevice({ id: 'r1', name: 'HQ', kind: 'router', ifaces: ['Gi0/0', 'Gi0/1', 'Gi0/2'] })
  n.addDevice({ id: 'r2', name: 'BR1', kind: 'router', ifaces: ['Gi0/0', 'Gi0/1'] })
  n.addDevice({ id: 'r3', name: 'BR2', kind: 'router', ifaces: ['Gi0/0', 'Gi0/1'] })
  pc(n, 'srv', 'Server', '10.0.0.10', '255.255.255.0', '10.0.0.1')
  pc(n, 'pc1', 'PC1', '10.1.1.10', '255.255.255.0', '10.1.1.1')
  pc(n, 'pc2', 'PC2', '10.2.2.10', '255.255.255.0', '10.2.2.1')

  n.connect('srv', 'e0', 'r1', 'Gi0/0')
  n.connect('r1', 'Gi0/1', 'r2', 'Gi0/0')
  n.connect('r1', 'Gi0/2', 'r3', 'Gi0/0')
  n.connect('r2', 'Gi0/1', 'pc1', 'e0')
  n.connect('r3', 'Gi0/1', 'pc2', 'e0')

  addr(n, 'r1', 'Gi0/0', '10.0.0.1', '255.255.255.0')
  addr(n, 'r1', 'Gi0/1', '10.10.1.1', '255.255.255.252')
  addr(n, 'r1', 'Gi0/2', '10.10.2.1', '255.255.255.252')
  addr(n, 'r2', 'Gi0/0', '10.10.1.2', '255.255.255.252')
  addr(n, 'r2', 'Gi0/1', '10.1.1.1', '255.255.255.0')
  addr(n, 'r3', 'Gi0/0', '10.10.2.2', '255.255.255.252')
  addr(n, 'r3', 'Gi0/1', '10.2.2.1', '255.255.255.0')
  return n
}

const EIGRP_LAYOUT = [
  { id: 'srv', x: 80, y: 180, type: 'server' as const, accent: 'var(--nq-beginner)' },
  { id: 'r1', x: 270, y: 180, type: 'router' as const },
  { id: 'r2', x: 530, y: 80, type: 'router' as const },
  { id: 'r3', x: 530, y: 280, type: 'router' as const },
  { id: 'pc1', x: 740, y: 80, type: 'pc' as const, accent: 'var(--nq-ccna)' },
  { id: 'pc2', x: 740, y: 280, type: 'pc' as const, accent: 'var(--nq-ccnp)' },
]

export const p2l3Config: ConfigureSpec = {
  build: eigrpLab,
  layout: EIGRP_LAYOUT,
  terminals: ['r1', 'r2', 'r3'],
  viewBox: { w: 870, h: 380 },
  tasks: [
    {
      id: 'hq',
      instruction: H('HQ router પર EIGRP AS 100 ચાલુ કરો અને ત્રણેય networks ઉમેરો', 'HQ router पर EIGRP AS 100 चालू करो और तीनों networks जोड़ो', 'Start EIGRP AS 100 on HQ and add all three networks'),
      why: H('EIGRP OSPF થી જુદો છે — LSA ને બદલે queries ફેલાવે, metric bandwidth+delay માંથી આવે. AS number એ જ EIGRP domain — બંને છેડે સરખો હોવો જોઈએ.', 'EIGRP OSPF से अलग है — LSA की जगह queries फैलाता है, metric bandwidth+delay से आता है। AS number ही EIGRP domain है — दोनों छोर पर एक जैसा होना चाहिए।', 'EIGRP differs from OSPF — it spreads queries instead of LSAs and derives its metric from bandwidth and delay. The AS number is the EIGRP domain — it must match at both ends.'),
      hints: [
        H('router eigrp <AS> → network statements', 'router eigrp <AS> → network statements', 'router eigrp <AS> → network statements'),
        H('ત્રણ networks: server LAN, BR1 link, BR2 link', 'तीन networks: server LAN, BR1 link, BR2 link', 'Three networks: server LAN, BR1 link, BR2 link'),
        H('enable\nconf t\nrouter eigrp 100\nnetwork 10.0.0.0\nnetwork 10.10.1.0\nnetwork 10.10.2.0', 'enable\nconf t\nrouter eigrp 100\nnetwork 10.0.0.0\nnetwork 10.10.1.0\nnetwork 10.10.2.0', 'enable\nconf t\nrouter eigrp 100\nnetwork 10.0.0.0\nnetwork 10.10.1.0\nnetwork 10.10.2.0'),
      ],
      check: (n) => (n.get('r1')?.eigrp?.networks.length ?? 0) >= 3,
      done: H('HQ પર EIGRP ચાલે છે', 'HQ पर EIGRP चल रहा है', 'EIGRP is running on HQ'),
    },
    {
      id: 'br1',
      instruction: H('BR1 પર EIGRP AS 100 ચાલુ કરો', 'BR1 पर EIGRP AS 100 चालू करो', 'Start EIGRP AS 100 on BR1'),
      hints: [
        H('BR1 tab → router eigrp 100', 'BR1 tab → router eigrp 100', 'BR1 tab → router eigrp 100'),
        H('AS number HQ જેવો જ હોવો જોઈએ — 100', 'AS number HQ जैसा ही होना चाहिए — 100', 'AS number must match HQ — 100'),
        H('enable\nconf t\nrouter eigrp 100\nnetwork 10.10.1.0\nnetwork 10.1.1.0', 'enable\nconf t\nrouter eigrp 100\nnetwork 10.10.1.0\nnetwork 10.1.1.0', 'enable\nconf t\nrouter eigrp 100\nnetwork 10.10.1.0\nnetwork 10.1.1.0'),
      ],
      check: (n) => (n.get('r2')?.eigrp?.networks.length ?? 0) >= 2,
      done: H('BR1 EIGRP domain માં છે', 'BR1 EIGRP domain में है', 'BR1 is in the EIGRP domain'),
    },
    {
      id: 'br2',
      instruction: H('BR2 પર EIGRP AS 100 ચાલુ કરો', 'BR2 पर EIGRP AS 100 चालू करो', 'Start EIGRP AS 100 on BR2'),
      hints: [
        H('BR2 tab પર જાઓ.', 'BR2 tab पर जाओ।', 'Switch to the BR2 tab.'),
        H('BR1 જેવું જ — AS 100, local networks', 'BR1 जैसा ही — AS 100, local networks', 'Same pattern as BR1 — AS 100, local networks'),
        H('enable\nconf t\nrouter eigrp 100\nnetwork 10.10.2.0\nnetwork 10.2.2.0', 'enable\nconf t\nrouter eigrp 100\nnetwork 10.10.2.0\nnetwork 10.2.2.0', 'enable\nconf t\nrouter eigrp 100\nnetwork 10.10.2.0\nnetwork 10.2.2.0'),
      ],
      check: (n) => (n.get('r3')?.eigrp?.networks.length ?? 0) >= 2,
      done: H('BR2 EIGRP domain માં છે', 'BR2 EIGRP domain में है', 'BR2 is in the EIGRP domain'),
    },
    {
      id: 'verify',
      instruction: H('PC1 પરથી Server (10.0.0.10) ને ping કરો', 'PC1 से Server (10.0.0.10) को ping करो', 'From PC1, ping Server at 10.0.0.10'),
      why: H('EIGRP Successor route ગોઠવી — Feasible Distance અને Reported Distance જુઓ "show ip eigrp topology" માં.', 'EIGRP Successor route बना लिया — Feasible Distance और Reported Distance देखो "show ip eigrp topology" में।', 'EIGRP has set up its successor route. Check "show ip eigrp topology" to see feasible and reported distances.'),
      hints: [
        H('PC1 tab પર જાઓ', 'PC1 tab पर जाओ', 'Switch to the PC1 tab'),
        H('show ip eigrp topology → D routes જુઓ', 'show ip eigrp topology → D routes देखो', 'show ip eigrp topology → check for D routes'),
        H('ping 10.0.0.10', 'ping 10.0.0.10', 'ping 10.0.0.10'),
      ],
      check: (n) => n.ping('pc1', '10.0.0.10').ok,
      done: H('Hub-and-spoke EIGRP network ચાલે છે', 'Hub-and-spoke EIGRP network चल रहा है', 'Hub-and-spoke EIGRP network is live'),
    },
  ],
  success: H('EIGRP Composite Metric = 256 × (10⁷/BW + Delay). Successor = best route, Feasible Successor = backup (FS Reported Distance < current Feasible Distance). "show ip eigrp topology" માં FD, RD, successor/FS જુઓ. DUAL: query ત્યારે જ ફેલાય જ્યારે FS ન મળે.', 'EIGRP Composite Metric = 256 × (10⁷/BW + Delay). Successor = best route, Feasible Successor = backup (FS Reported Distance < current Feasible Distance)। "show ip eigrp topology" में FD, RD, successor/FS देखो। DUAL: query तभी फैलती है जब FS न मिले।', 'EIGRP Composite Metric = 256 × (10⁷/BW + Delay). The successor is the best route; a feasible successor is the instant backup (FS reported distance < current feasible distance). Check "show ip eigrp topology" for FD, RD, successor and FS. DUAL only sends queries when no FS exists.'),
}

/* ───────── p2l3 Break-it ───────── */

function eigrpWorking() {
  const n = eigrpLab()
  for (const id of ['r1', 'r2', 'r3']) n.get(id)!.ipRouting = true
  n.get('r1')!.eigrp = { asn: 100, networks: [{ ip: '10.0.0.0' }, { ip: '10.10.1.0' }, { ip: '10.10.2.0' }], passive: [], autoSummary: false }
  n.get('r2')!.eigrp = { asn: 100, networks: [{ ip: '10.10.1.0' }, { ip: '10.1.1.0' }], passive: [], autoSummary: false }
  n.get('r3')!.eigrp = { asn: 100, networks: [{ ip: '10.10.2.0' }, { ip: '10.2.2.0' }], passive: [], autoSummary: false }
  return n
}

export const p2l3Break: BreakSpec = {
  build: eigrpWorking,
  layout: EIGRP_LAYOUT,
  viewBox: { w: 870, h: 380 },
  intro: {
    gu: 'Hub-and-spoke EIGRP network ચાલે છે. AS mismatch, interface shutdown, gateway ખોટું — એક પછી એક બગાડો અને ધારો કે ping ક્યાં ફેલ થશે.',
    hi: 'Hub-and-spoke EIGRP network चल रहा है। AS mismatch, interface shutdown, gateway ग़लत — एक के बाद एक बिगाड़ो और सोचो कि ping कहां fail होगा।',
    en: 'The hub-and-spoke EIGRP network works. Break one thing — AS mismatch, shutdown, wrong gateway — predict where the ping fails, then test.',
  },
  probes: [
    { id: 'pc1-srv', from: 'pc1', to: 'srv', destIp: '10.0.0.10', label: H('PC1 → Server', 'PC1 → Server', 'PC1 → Server') },
    { id: 'pc2-srv', from: 'pc2', to: 'srv', destIp: '10.0.0.10', label: H('PC2 → Server', 'PC2 → Server', 'PC2 → Server') },
  ],
  actions: [
    {
      id: 'as-mismatch',
      label: H('BR1 ના EIGRP AS 200 કરો', 'BR1 का EIGRP AS 200 करो', 'Change BR1 EIGRP to AS 200'),
      explain: { gu: 'BR1 AS 200 — HQ AS 100. AS match ન થાય તો neighbor ban ન બને.', hi: 'BR1 AS 200 — HQ AS 100. AS match न हो तो neighbor नहीं बनता।', en: 'BR1 at AS 200, HQ at AS 100 — mismatched AS numbers prevent adjacency.' },
      expect: { gu: 'BR1 HQ થી disconnect — PC1 ને Server route નહીં મળે.', hi: 'BR1 HQ से disconnect — PC1 को Server route नहीं मिलेगा।', en: 'BR1 disconnects from HQ — PC1 loses its route to Server.' },
      apply: (n) => { n.get('r2')!.eigrp!.asn = 200; n.rev++ },
      revert: (n) => { n.get('r2')!.eigrp!.asn = 100; n.rev++ },
    },
    {
      id: 'shut-hq-br2',
      label: H('HQ → BR2 link shutdown', 'HQ → BR2 link shutdown', 'Shut HQ → BR2 link'),
      explain: { gu: 'HQ ના Gi0/2 (BR2 તરફ) shutdown.', hi: 'HQ के Gi0/2 (BR2 की तरफ़) shutdown।', en: 'Gi0/2 on HQ (toward BR2) shuts down.' },
      expect: { gu: 'BR2 isolated — PC2 ને server route નથી.', hi: 'BR2 isolated — PC2 को server route नहीं।', en: 'BR2 is isolated — PC2 has no route to server.' },
      apply: (n) => { n.get('r1')!.iface('Gi0/2')!.shutdown = true; n.rev++ },
      revert: (n) => { n.get('r1')!.iface('Gi0/2')!.shutdown = false; n.rev++ },
    },
    {
      id: 'missing-network',
      label: H('PC2 નો gateway ખોટો કરો', 'PC2 का gateway ग़लत करो', 'Set wrong gateway on PC2'),
      explain: { gu: 'PC2 ને 10.2.2.99 gateway — જે ખરેખર કોઈ device નથી. First hop fail.', hi: 'PC2 को 10.2.2.99 gateway — जो कोई device नहीं है। First hop fail।', en: 'PC2 uses 10.2.2.99 as gateway — no such device. First hop fails.' },
      expect: { gu: 'PC2 traffic LAN થી બહાર ન નીકળે — gateway unreachable.', hi: 'PC2 traffic LAN से बाहर न निकले — gateway unreachable।', en: 'PC2 traffic never leaves the LAN — gateway unreachable.' },
      apply: (n) => { n.get('pc2')!.defaultGateway = '10.2.2.99'; n.rev++ },
      revert: (n) => { n.get('pc2')!.defaultGateway = '10.2.2.1'; n.rev++ },
    },
  ],
}

/* ═══════════════════════════════════════════════════════════════════════════
   p2l4 Break-it — BGP Fundamentals
   ═══════════════════════════════════════════════════════════════════════════ */

function bgpWorking() {
  const n = new Network()
  n.addDevice({ id: 'cust', name: 'CUST', kind: 'router', ifaces: ['Gi0/0', 'Gi0/1', 'Gi0/2'] })
  n.addDevice({ id: 'isp1', name: 'ISP1', kind: 'router', ifaces: ['Gi0/0', 'Gi0/1'] })
  n.addDevice({ id: 'isp2', name: 'ISP2', kind: 'router', ifaces: ['Gi0/0', 'Gi0/1'] })
  pc(n, 'pc', 'PC', '192.168.1.10', '255.255.255.0', '192.168.1.1')
  pc(n, 'srv', 'Server', '8.8.8.10', '255.255.255.0', '8.8.8.1')

  n.connect('pc', 'e0', 'cust', 'Gi0/0')
  n.connect('cust', 'Gi0/1', 'isp1', 'Gi0/0')
  n.connect('cust', 'Gi0/2', 'isp2', 'Gi0/0')
  n.connect('isp1', 'Gi0/1', 'srv', 'e0')

  addr(n, 'cust', 'Gi0/0', '192.168.1.1', '255.255.255.0')
  addr(n, 'cust', 'Gi0/1', '10.0.1.1', '255.255.255.252')
  addr(n, 'cust', 'Gi0/2', '10.0.2.1', '255.255.255.252')
  addr(n, 'isp1', 'Gi0/0', '10.0.1.2', '255.255.255.252')
  addr(n, 'isp1', 'Gi0/1', '8.8.8.1', '255.255.255.0')
  addr(n, 'isp2', 'Gi0/0', '10.0.2.2', '255.255.255.252')

  for (const id of ['cust', 'isp1', 'isp2']) n.get(id)!.ipRouting = true
  n.get('cust')!.bgp = { asn: 65001, neighbors: [{ ip: '10.0.1.2', remoteAs: 65010 }, { ip: '10.0.2.2', remoteAs: 65020 }], networks: [{ ip: '192.168.1.0', mask: '255.255.255.0' }] }
  n.get('isp1')!.bgp = { asn: 65010, neighbors: [{ ip: '10.0.1.1', remoteAs: 65001 }], networks: [{ ip: '8.8.8.0', mask: '255.255.255.0' }] }
  n.get('isp2')!.bgp = { asn: 65020, neighbors: [{ ip: '10.0.2.1', remoteAs: 65001 }], networks: [] }
  return n
}

export const p2l4Break: BreakSpec = {
  build: bgpWorking,
  layout: [
    { id: 'pc', x: 70, y: 180, type: 'pc' as const, accent: 'var(--nq-beginner)' },
    { id: 'cust', x: 250, y: 180, type: 'router' as const },
    { id: 'isp1', x: 460, y: 80, type: 'router' as const },
    { id: 'isp2', x: 460, y: 285, type: 'router' as const },
    { id: 'srv', x: 660, y: 80, type: 'server' as const, accent: 'var(--nq-ccnp)' },
  ],
  viewBox: { w: 780, h: 380 },
  intro: {
    gu: 'Dual-homed BGP network ચાલે છે — CUST બે ISP સાથે peer કરે છે. AS number, neighbor IP, network statement — એક-એક બગાડો અને traffic flow ધારો.',
    hi: 'Dual-homed BGP network चल रहा है — CUST दो ISP से peer करता है। AS number, neighbor IP, network statement — एक-एक बिगाड़ो और traffic flow अंदाज़ा लगाओ।',
    en: 'The dual-homed BGP network is live — CUST peers with two ISPs. Break AS numbers, neighbor IPs, or network statements one at a time and predict the traffic flow.',
  },
  probes: [
    { id: 'pc-srv', from: 'pc', to: 'srv', destIp: '8.8.8.10', label: H('PC → Server', 'PC → Server', 'PC → Server') },
  ],
  actions: [
    {
      id: 'wrong-remote-as',
      label: H('CUST → ISP1 ના remote-as ખોટો કરો', 'CUST → ISP1 का remote-as ग़लत करो', 'Wrong remote-as for CUST → ISP1'),
      explain: { gu: 'CUST ISP1 ને AS 65099 ધારે — ખરેખર 65010 છે. OPEN message reject.', hi: 'CUST ISP1 को AS 65099 मानता है — असल में 65010 है। OPEN message reject।', en: 'CUST thinks ISP1 is AS 65099 — actually 65010. OPEN message rejected.' },
      expect: { gu: 'ISP1 session down — 8.8.8.0 route ગઈ, server unreachable.', hi: 'ISP1 session down — 8.8.8.0 route गई, server unreachable।', en: 'ISP1 session is down — 8.8.8.0 route gone, server unreachable.' },
      apply: (n) => { const nb = n.get('cust')!.bgp!.neighbors.find(x => x.ip === '10.0.1.2')!; nb.remoteAs = 65099; n.rev++ },
      revert: (n) => { const nb = n.get('cust')!.bgp!.neighbors.find(x => x.ip === '10.0.1.2')!; nb.remoteAs = 65010; n.rev++ },
    },
    {
      id: 'remove-network',
      label: H('CUST નું network statement હટાવો', 'CUST का network statement हटाओ', 'Remove CUST network statement'),
      explain: { gu: 'CUST 192.168.1.0 advertise ન કરે — ISP ને return route નથી.', hi: 'CUST 192.168.1.0 advertise नहीं करता — ISP को return route नहीं।', en: 'CUST stops advertising 192.168.1.0 — ISPs have no return route.' },
      expect: { gu: 'PC ping out જાય, reply ન આવે — no return path.', hi: 'PC ping out जाए, reply न आए — no return path।', en: 'PC ping goes out, no reply — no return path.' },
      apply: (n) => { n.get('cust')!.bgp!.networks = []; n.rev++ },
      revert: (n) => { n.get('cust')!.bgp!.networks = [{ ip: '192.168.1.0', mask: '255.255.255.0' }]; n.rev++ },
    },
    {
      id: 'shut-isp1',
      label: H('ISP1 link shutdown', 'ISP1 link shutdown', 'Shut ISP1 link'),
      explain: { gu: 'Primary ISP link down — backup ISP2 હોય તો traffic shift થાય, પણ ISP2 server route advertise કરતું નથી.', hi: 'Primary ISP link down — backup ISP2 हो तो traffic shift हो, पर ISP2 server route advertise नहीं करता।', en: 'Primary ISP link down — traffic could shift to ISP2, but ISP2 is not advertising the server route.' },
      expect: { gu: 'ISP1 link down અને ISP2 route नથી — server unreachable.', hi: 'ISP1 link down और ISP2 route नहीं — server unreachable।', en: 'ISP1 link down and ISP2 has no route — server unreachable.' },
      apply: (n) => { n.get('cust')!.iface('Gi0/1')!.shutdown = true; n.rev++ },
      revert: (n) => { n.get('cust')!.iface('Gi0/1')!.shutdown = false; n.rev++ },
    },
  ],
}

/* ═══════════════════════════════════════════════════════════════════════════
   p2l5 — BGP Path Selection Configure
   ═══════════════════════════════════════════════════════════════════════════ */

function bgpPathLab() {
  const n = new Network()
  n.addDevice({ id: 'r1', name: 'R1', kind: 'router', ifaces: ['Gi0/0', 'Gi0/1', 'Gi0/2'] })
  n.addDevice({ id: 'isp-a', name: 'ISP-A', kind: 'router', ifaces: ['Gi0/0', 'Gi0/1'] })
  n.addDevice({ id: 'isp-b', name: 'ISP-B', kind: 'router', ifaces: ['Gi0/0', 'Gi0/1'] })
  n.addDevice({ id: 'core', name: 'Core', kind: 'router', ifaces: ['Gi0/0', 'Gi0/1', 'Gi0/2'] })
  pc(n, 'lan', 'LAN', '192.168.0.10', '255.255.255.0', '192.168.0.1')
  pc(n, 'web', 'Web', '100.0.0.10', '255.255.255.0', '100.0.0.1')

  n.connect('lan', 'e0', 'r1', 'Gi0/0')
  n.connect('r1', 'Gi0/1', 'isp-a', 'Gi0/0')
  n.connect('r1', 'Gi0/2', 'isp-b', 'Gi0/0')
  n.connect('isp-a', 'Gi0/1', 'core', 'Gi0/0')
  n.connect('isp-b', 'Gi0/1', 'core', 'Gi0/1')
  n.connect('core', 'Gi0/2', 'web', 'e0')

  addr(n, 'r1', 'Gi0/0', '192.168.0.1', '255.255.255.0')
  addr(n, 'r1', 'Gi0/1', '10.1.0.1', '255.255.255.252')
  addr(n, 'r1', 'Gi0/2', '10.2.0.1', '255.255.255.252')
  addr(n, 'isp-a', 'Gi0/0', '10.1.0.2', '255.255.255.252')
  addr(n, 'isp-a', 'Gi0/1', '172.16.0.1', '255.255.255.252')
  addr(n, 'isp-b', 'Gi0/0', '10.2.0.2', '255.255.255.252')
  addr(n, 'isp-b', 'Gi0/1', '172.16.1.1', '255.255.255.252')
  addr(n, 'core', 'Gi0/0', '172.16.0.2', '255.255.255.252')
  addr(n, 'core', 'Gi0/1', '172.16.1.2', '255.255.255.252')
  addr(n, 'core', 'Gi0/2', '100.0.0.1', '255.255.255.0')

  for (const id of ['r1', 'isp-a', 'isp-b', 'core']) n.get(id)!.ipRouting = true
  n.get('isp-a')!.bgp = { asn: 65010, neighbors: [{ ip: '10.1.0.1', remoteAs: 65001 }, { ip: '172.16.0.2', remoteAs: 65099 }], networks: [] }
  n.get('isp-b')!.bgp = { asn: 65020, neighbors: [{ ip: '10.2.0.1', remoteAs: 65001 }, { ip: '172.16.1.2', remoteAs: 65099 }], networks: [] }
  n.get('core')!.bgp = { asn: 65099, neighbors: [{ ip: '172.16.0.1', remoteAs: 65010 }, { ip: '172.16.1.1', remoteAs: 65020 }], networks: [{ ip: '100.0.0.0', mask: '255.255.255.0' }] }
  return n
}

export const p2l5Config: ConfigureSpec = {
  build: bgpPathLab,
  layout: [
    { id: 'lan', x: 50, y: 180, type: 'pc' as const, accent: 'var(--nq-beginner)' },
    { id: 'r1', x: 220, y: 180, type: 'router' as const },
    { id: 'isp-a', x: 440, y: 70, type: 'router' as const },
    { id: 'isp-b', x: 440, y: 290, type: 'router' as const },
    { id: 'core', x: 660, y: 180, type: 'router' as const },
    { id: 'web', x: 840, y: 180, type: 'server' as const, accent: 'var(--nq-ccnp)' },
  ],
  terminals: ['r1'],
  viewBox: { w: 920, h: 380 },
  tasks: [
    {
      id: 'bgp-start',
      instruction: H('R1 પર BGP AS 65001 ચાલુ કરો અને બંને ISP સાથે peer કરો', 'R1 पर BGP AS 65001 चालू करो और दोनों ISP से peer करो', 'Start BGP AS 65001 on R1 and peer with both ISPs'),
      why: H('R1 dual-homed છે — ISP-A (AS 65010, 10.1.0.2) અને ISP-B (AS 65020, 10.2.0.2). બંનેમાંથી Web (100.0.0.0) ના route મળશે.', 'R1 dual-homed है — ISP-A (AS 65010, 10.1.0.2) और ISP-B (AS 65020, 10.2.0.2)। दोनों से Web (100.0.0.0) का route मिलेगा।', 'R1 is dual-homed to ISP-A (AS 65010, 10.1.0.2) and ISP-B (AS 65020, 10.2.0.2). Both will offer a route to Web (100.0.0.0).'),
      hints: [
        H('router bgp <AS> → neighbor + network', 'router bgp <AS> → neighbor + network', 'router bgp <AS> → neighbor + network'),
        H('ISP-A = 10.1.0.2 AS 65010, ISP-B = 10.2.0.2 AS 65020', 'ISP-A = 10.1.0.2 AS 65010, ISP-B = 10.2.0.2 AS 65020', 'ISP-A = 10.1.0.2 AS 65010, ISP-B = 10.2.0.2 AS 65020'),
        H('enable\nconf t\nrouter bgp 65001\nneighbor 10.1.0.2 remote-as 65010\nneighbor 10.2.0.2 remote-as 65020\nnetwork 192.168.0.0 mask 255.255.255.0', 'enable\nconf t\nrouter bgp 65001\nneighbor 10.1.0.2 remote-as 65010\nneighbor 10.2.0.2 remote-as 65020\nnetwork 192.168.0.0 mask 255.255.255.0', 'enable\nconf t\nrouter bgp 65001\nneighbor 10.1.0.2 remote-as 65010\nneighbor 10.2.0.2 remote-as 65020\nnetwork 192.168.0.0 mask 255.255.255.0'),
      ],
      check: (n) => (n.get('r1')?.bgp?.neighbors.length ?? 0) >= 2,
      done: H('R1 બંને ISP સાથે peer કરે છે', 'R1 दोनों ISP से peer करता है', 'R1 peers with both ISPs'),
    },
    {
      id: 'local-pref',
      instruction: H('ISP-A ને local-preference 200 આપો (default 100 છે) — ISP-A preferred path બને', 'ISP-A को local-preference 200 दो (default 100 है) — ISP-A preferred path बने', 'Set local-preference 200 on ISP-A (default is 100) to make it the preferred path'),
      why: H('Local-pref higher = better. BGP 13 tie-breakers માં local-pref Weight પછી સૌથી પહેલો compare થાય — AS-path length કે MED પહેલાં.', 'Local-pref higher = better. BGP के 13 tie-breakers में local-pref Weight के बाद सबसे पहले compare होता है — AS-path length या MED से पहले।', 'Higher local-pref wins. Among BGP\'s 13 tie-breakers, local-pref is compared right after weight — before AS-path length or MED.'),
      hints: [
        H('Higher local-pref = preferred path', 'Higher local-pref = preferred path', 'Higher local-pref = preferred path'),
        H('neighbor <ip> local-preference <value>', 'neighbor <ip> local-preference <value>', 'neighbor <ip> local-preference <value>'),
        H('neighbor 10.1.0.2 local-preference 200', 'neighbor 10.1.0.2 local-preference 200', 'neighbor 10.1.0.2 local-preference 200'),
      ],
      check: (n) => {
        const nb = n.get('r1')?.bgp?.neighbors.find(x => x.ip === '10.1.0.2')
        return (nb?.localPref ?? 100) > 100
      },
      done: H('ISP-A preferred path છે (LP 200)', 'ISP-A preferred path है (LP 200)', 'ISP-A is the preferred path (LP 200)'),
    },
    {
      id: 'verify',
      instruction: H('LAN થી Web (100.0.0.10) ને ping કરો — traffic ISP-A થઈને જવું જોઈએ', 'LAN से Web (100.0.0.10) को ping करो — traffic ISP-A से होकर जाना चाहिए', 'From LAN ping Web (100.0.0.10) — traffic should go through ISP-A'),
      hints: [
        H('R1 tab → show ip bgp', 'R1 tab → show ip bgp', 'R1 tab → show ip bgp'),
        H('LP 200 વાળો path best (>) હોવો જોઈએ', 'LP 200 वाला path best (>) होना चाहिए', 'The path with LP 200 should be best (>)'),
        H('end\nping 100.0.0.10', 'end\nping 100.0.0.10', 'end\nping 100.0.0.10'),
      ],
      check: (n) => n.ping('lan', '100.0.0.10').ok,
      done: H('Traffic ISP-A preferred path થઈ Web પહોંચે છે', 'Traffic ISP-A preferred path से Web पहुँच रहा है', 'Traffic reaches Web via the ISP-A preferred path'),
    },
  ],
  success: H('BGP Path Selection ના 13 tie-breakers માંથી local-preference = #2 (Weight પછી). Higher LP wins. Real world: route-map + set local-preference. AS-path prepending (#3) outbound traffic influence, LP inbound.', 'BGP Path Selection के 13 tie-breakers में local-preference = #2 (Weight के बाद)। Higher LP जीतता है। Real world: route-map + set local-preference। AS-path prepending (#3) outbound traffic influence, LP inbound।', 'Of BGP\'s 13 path-selection tie-breakers, local-preference is #2 (after weight). Higher LP wins. In the real world you set it via a route-map. AS-path prepending (#3) influences outbound; LP influences inbound.'),
}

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
   p4l1 — Structured Troubleshooting Lab
   A broken multi-area OSPF+VLAN network. Student diagnoses and fixes.
   ═══════════════════════════════════════════════════════════════════════════ */

function troubleshootLab() {
  const n = new Network()
  n.addDevice({ id: 'core', name: 'Core', kind: 'router', ifaces: ['Gi0/0', 'Gi0/1', 'Gi0/2'] })
  n.addDevice({ id: 'dist', name: 'Dist', kind: 'router', ifaces: ['Gi0/0', 'Gi0/1', 'Gi0/2'] })
  n.addDevice({ id: 'access', name: 'Access', kind: 'switch', ifaces: ['Gi0/0', 'Gi0/1', 'Gi0/2'] })
  pc(n, 'srv', 'Server', '10.0.0.10', '255.255.255.0', '10.0.0.1')
  pc(n, 'user', 'User', '192.168.1.10', '255.255.255.0', '192.168.1.1')

  n.connect('srv', 'e0', 'core', 'Gi0/0')
  n.connect('core', 'Gi0/1', 'dist', 'Gi0/0')
  n.connect('dist', 'Gi0/1', 'access', 'Gi0/0')
  n.connect('access', 'Gi0/1', 'user', 'e0')

  addr(n, 'core', 'Gi0/0', '10.0.0.1', '255.255.255.0')
  addr(n, 'core', 'Gi0/1', '172.16.0.1', '255.255.255.252')
  addr(n, 'dist', 'Gi0/0', '172.16.0.2', '255.255.255.252')
  addr(n, 'dist', 'Gi0/1', '192.168.1.1', '255.255.255.0')

  n.get('core')!.ipRouting = true
  n.get('dist')!.ipRouting = true

  // Core has OSPF configured correctly
  n.get('core')!.ospf = {
    pid: 1,
    networks: [
      { ip: '10.0.0.0', wildcard: '0.0.0.255', area: 0 },
      { ip: '172.16.0.0', wildcard: '0.0.0.3', area: 0 },
    ],
    passive: [],
    referenceBandwidth: 100_000,
  }

  // Dist is INTENTIONALLY broken: no OSPF configured
  // Student must discover Dist has no routing protocol and fix it

  return n
}

const TS_LAYOUT = [
  { id: 'srv', x: 60, y: 180, type: 'server' as const, accent: 'var(--nq-ccnp)' },
  { id: 'core', x: 240, y: 180, type: 'router' as const },
  { id: 'dist', x: 460, y: 180, type: 'router' as const },
  { id: 'access', x: 660, y: 180, type: 'switch' as const },
  { id: 'user', x: 840, y: 180, type: 'pc' as const, accent: 'var(--nq-beginner)' },
]

export const p4l1Config: ConfigureSpec = {
  build: troubleshootLab,
  layout: TS_LAYOUT,
  terminals: ['core', 'dist'],
  viewBox: { w: 920, h: 360 },
  tasks: [
    {
      id: 'diagnose',
      instruction: H(
        'User (192.168.1.10) Server (10.0.0.10) ને ping કરી શકતો નથી. Bottom-up approach: પહેલા Layer 3 ચેક કરો — Dist પર "show ip route" વાપરો.',
        'User (192.168.1.10) Server (10.0.0.10) को ping नहीं कर पा रहा। Bottom-up approach: पहले Layer 3 check करो — Dist पर "show ip route" वापरो।',
        'User (192.168.1.10) cannot ping Server (10.0.0.10). Bottom-up: check Layer 3 first — run "show ip route" on Dist.',
      ),
      why: H(
        'Structured troubleshooting: Layer 1 (links up? ✓), Layer 2 (switch ✓), Layer 3 — routing table ma server nu route chhe? "show ip route" thi check karo.',
        'Structured troubleshooting: Layer 1 (links up? ✓), Layer 2 (switch ✓), Layer 3 — routing table में server का route है? "show ip route" से check करो।',
        'Structured troubleshooting: Layer 1 (links up? ✓), Layer 2 (switch ✓), Layer 3 — does the routing table have server route? Check with "show ip route".',
      ),
      hints: [
        H('Dist tab par jao ane routing table juo.', 'Dist tab पर जाओ और routing table देखो।', 'Go to the Dist tab and check the routing table.'),
        H('show ip route thi connected routes j dekhase — 10.0.0.0 ni route nathi.', 'show ip route से connected routes ही दिखेंगी — 10.0.0.0 की route नहीं।', 'show ip route shows only connected routes — no route to 10.0.0.0.'),
        H('enable\nshow ip route\nshow ip protocols', 'enable\nshow ip route\nshow ip protocols', 'enable\nshow ip route\nshow ip protocols'),
      ],
      check: (_n) => true,
      done: H('Routing table ma server route nathi — OSPF chalu nathi!', 'Routing table में server route नहीं — OSPF चालू नहीं!', 'No server route in routing table — OSPF is not running!'),
    },
    {
      id: 'fix-ospf',
      instruction: H(
        'Problem: Dist par OSPF configure j nathi. OSPF process 1 start karo — 172.16.0.0/30 ane 192.168.1.0/24 banne area 0 ma.',
        'Problem: Dist पर OSPF configure ही नहीं है। OSPF process 1 start करो — 172.16.0.0/30 और 192.168.1.0/24 दोनों area 0 में।',
        'Problem: OSPF is not configured on Dist. Start OSPF process 1 — put 172.16.0.0/30 and 192.168.1.0/24 both in area 0.',
      ),
      why: H(
        'Dist ane Core vachche OSPF adjacency banvanu padse jethij Dist ne 10.0.0.0 ni route malay — ane Core ne 192.168.1.0 ni.',
        'Dist और Core के बीच OSPF adjacency बनानी पड़ेगी ताकि Dist को 10.0.0.0 की route मिले — और Core को 192.168.1.0 की।',
        'Dist and Core need an OSPF adjacency so Dist learns the 10.0.0.0 route — and Core learns 192.168.1.0.',
      ),
      hints: [
        H('Dist tab par OSPF configure karo.', 'Dist tab पर OSPF configure करो।', 'Configure OSPF on the Dist tab.'),
        H('router ospf 1 → network statements area 0 ma.', 'router ospf 1 → network statements area 0 में।', 'router ospf 1 → network statements in area 0.'),
        H('enable\nconf t\nrouter ospf 1\nnetwork 172.16.0.0 0.0.0.3 area 0\nnetwork 192.168.1.0 0.0.0.255 area 0', 'enable\nconf t\nrouter ospf 1\nnetwork 172.16.0.0 0.0.0.3 area 0\nnetwork 192.168.1.0 0.0.0.255 area 0', 'enable\nconf t\nrouter ospf 1\nnetwork 172.16.0.0 0.0.0.3 area 0\nnetwork 192.168.1.0 0.0.0.255 area 0'),
      ],
      check: (n) => (n.get('dist')?.ospf?.networks.length ?? 0) >= 2,
      done: H('Dist par OSPF chalu — adjacency bani!', 'Dist पर OSPF चालू — adjacency बनी!', 'OSPF running on Dist — adjacency formed!'),
    },
    {
      id: 'verify',
      instruction: H(
        'Fix verify karo: Core parthi User (192.168.1.10) ne ping karo — ane Dist parthi Server (10.0.0.10) ne.',
        'Fix verify करो: Core से User (192.168.1.10) को ping करो — और Dist से Server (10.0.0.10) को।',
        'Verify the fix: ping User (192.168.1.10) from Core — and Server (10.0.0.10) from Dist.',
      ),
      why: H(
        'Troubleshooting nu chhellu step: verify. Fix pachhi banne disha ma connectivity test karo. "show ip ospf neighbor" thi adjacency confirm, "show ip route" thi route confirm, pachhi ping.',
        'Troubleshooting का आखिरी step: verify। Fix के बाद दोनों दिशाओं में connectivity test। "show ip ospf neighbor" से adjacency confirm, "show ip route" से route confirm, फिर ping।',
        'Last troubleshooting step: verify. After the fix, test connectivity both ways. Confirm adjacency with "show ip ospf neighbor", route with "show ip route", then ping.',
      ),
      hints: [
        H('Core tab → show ip ospf neighbor', 'Core tab → show ip ospf neighbor', 'Core tab → show ip ospf neighbor'),
        H('show ip route ma O routes dekhavi joiye', 'show ip route में O routes दिखनी चाहिए', 'show ip route should now show O routes'),
        H('end\nping 192.168.1.10', 'end\nping 192.168.1.10', 'end\nping 192.168.1.10'),
      ],
      check: (n) => n.ping('core', '192.168.1.10').ok && n.ping('dist', '10.0.0.10').ok,
      done: H('Bi-directional ping success — problem solved!', 'Bi-directional ping success — problem solved!', 'Bi-directional ping success — problem solved!'),
    },
  ],
  success: H(
    'Structured Troubleshooting method: 1) Scope (ko affect thay?) 2) Bottom-up (L1→L2→L3) 3) "show ip route" thi route missing identify 4) OSPF configure (root cause fix) 5) Verify bi-directional. Random commands na type karo — method follow karo.',
    'Structured Troubleshooting method: 1) Scope (कौन affect?) 2) Bottom-up (L1→L2→L3) 3) "show ip route" से route missing identify 4) OSPF configure (root cause fix) 5) Verify bi-directional। Random commands न type करो — method follow करो।',
    'Structured Troubleshooting method: 1) Scope (who is affected?) 2) Bottom-up (L1→L2→L3) 3) "show ip route" identifies missing route 4) Configure OSPF (root cause fix) 5) Verify bi-directional. Don\'t type random commands — follow the method.',
  ),
}

/* ───────── p4l1 Break-it ───────── */

function troubleshootWorking() {
  const n = troubleshootLab()
  n.get('dist')!.ospf = {
    pid: 1,
    networks: [
      { ip: '172.16.0.0', wildcard: '0.0.0.3', area: 0 },
      { ip: '192.168.1.0', wildcard: '0.0.0.255', area: 0 },
    ],
    passive: [],
    referenceBandwidth: 100_000,
  }
  return n
}

export const p4l1Break: BreakSpec = {
  build: troubleshootWorking,
  layout: TS_LAYOUT,
  viewBox: { w: 920, h: 360 },
  intro: {
    gu: 'Three-tier network chale chhe — Server thi User sudhi ping thay. Hve ek-ek fault inject karo ane "shu tuti?" dharo pehla, test pachhi.',
    hi: 'Three-tier network चल रहा है — Server से User तक ping होता है। अब एक-एक fault inject करो और "क्या टूटा?" अंदाज़ा पहले लगाओ, test बाद में।',
    en: 'The three-tier network is healthy — Server pings User end to end. Inject one fault at a time, predict what breaks, then test.',
  },
  probes: [
    { id: 'user-srv', from: 'user', to: 'srv', destIp: '10.0.0.10', label: H('User → Server', 'User → Server', 'User → Server') },
    { id: 'srv-user', from: 'srv', to: 'user', destIp: '192.168.1.10', label: H('Server → User', 'Server → User', 'Server → User') },
  ],
  actions: [
    {
      id: 'shut-core-dist',
      label: H('Core → Dist link shutdown', 'Core → Dist link shutdown', 'Shut Core → Dist link'),
      explain: { gu: 'Core ane Dist ni ekmaatra link tuti — routing adjacency down.', hi: 'Core और Dist की एकमात्र link टूटी — routing adjacency down।', en: 'The only link between Core and Dist is down — routing adjacency lost.' },
      expect: { gu: 'Badhu traffic band — User ane Server banne isolated.', hi: 'सारा traffic बंद — User और Server दोनों isolated।', en: 'All traffic stops — both User and Server are isolated.' },
      apply: (n) => { n.get('core')!.iface('Gi0/1')!.shutdown = true; n.rev++ },
      revert: (n) => { n.get('core')!.iface('Gi0/1')!.shutdown = false; n.rev++ },
    },
    {
      id: 'wrong-gw',
      label: H('User no gateway khoTo karo', 'User का gateway ग़लत करो', 'Set wrong gateway on User'),
      explain: { gu: 'User ne 192.168.1.99 gateway — koi device nathi tyar.', hi: 'User को 192.168.1.99 gateway — कोई device नहीं वहां।', en: 'User gets 192.168.1.99 as gateway — no device there.' },
      expect: { gu: 'User traffic LAN thi bahar na niklay — first hop fail.', hi: 'User traffic LAN से बाहर न निकले — first hop fail।', en: 'User traffic never leaves the LAN — first hop fails.' },
      apply: (n) => { n.get('user')!.defaultGateway = '192.168.1.99'; n.rev++ },
      revert: (n) => { n.get('user')!.defaultGateway = '192.168.1.1'; n.rev++ },
    },
    {
      id: 'remove-ospf-dist',
      label: H('Dist nI OSPF hatavo', 'Dist की OSPF हटाओ', 'Remove OSPF from Dist'),
      explain: { gu: 'Dist par OSPF hatu — connected routes j rahi. Core ne User subnet ni route nathi.', hi: 'Dist पर OSPF हटा — connected routes ही रहीं। Core को User subnet की route नहीं।', en: 'OSPF removed from Dist — only connected routes remain. Core loses route to User subnet.' },
      expect: { gu: 'Server thi User ni ping fail — Core ne 192.168.1.0 ni route nathi.', hi: 'Server से User की ping fail — Core को 192.168.1.0 की route नहीं।', en: 'Server-to-User ping fails — Core has no route to 192.168.1.0.' },
      apply: (n) => { n.get('dist')!.ospf = undefined; n.rev++ },
      revert: (n) => {
        n.get('dist')!.ospf = {
          pid: 1,
          networks: [
            { ip: '172.16.0.0', wildcard: '0.0.0.3', area: 0 },
            { ip: '192.168.1.0', wildcard: '0.0.0.255', area: 0 },
          ],
          passive: [],
          referenceBandwidth: 100_000,
        }
        n.rev++
      },
    },
  ],
}

/* ═══════════════════════════════════════════════════════════════════════════
   p4l3 — Dual-ISP BGP Project
   ═══════════════════════════════════════════════════════════════════════════ */

function dualIspLab() {
  const n = new Network()
  n.addDevice({ id: 'r1', name: 'R1-Border', kind: 'router', ifaces: ['Gi0/0', 'Gi0/1', 'Gi0/2'] })
  n.addDevice({ id: 'ispa', name: 'ISP-A', kind: 'router', ifaces: ['Gi0/0', 'Gi0/1'] })
  n.addDevice({ id: 'ispb', name: 'ISP-B', kind: 'router', ifaces: ['Gi0/0', 'Gi0/1'] })
  pc(n, 'lan', 'LAN', '10.1.0.10', '255.255.255.0', '10.1.0.1')
  pc(n, 'web', 'Internet', '8.8.8.10', '255.255.255.0', '8.8.8.1')

  n.connect('lan', 'e0', 'r1', 'Gi0/0')
  n.connect('r1', 'Gi0/1', 'ispa', 'Gi0/0')
  n.connect('r1', 'Gi0/2', 'ispb', 'Gi0/0')
  n.connect('ispa', 'Gi0/1', 'web', 'e0')

  addr(n, 'r1', 'Gi0/0', '10.1.0.1', '255.255.255.0')
  addr(n, 'r1', 'Gi0/1', '203.0.113.1', '255.255.255.252')
  addr(n, 'r1', 'Gi0/2', '198.51.100.1', '255.255.255.252')
  addr(n, 'ispa', 'Gi0/0', '203.0.113.2', '255.255.255.252')
  addr(n, 'ispa', 'Gi0/1', '8.8.8.1', '255.255.255.0')
  addr(n, 'ispb', 'Gi0/0', '198.51.100.2', '255.255.255.252')

  for (const id of ['r1', 'ispa', 'ispb']) n.get(id)!.ipRouting = true

  // ISPs already have BGP configured
  n.get('ispa')!.bgp = {
    asn: 100,
    neighbors: [{ ip: '203.0.113.1', remoteAs: 65001 }],
    networks: [{ ip: '8.8.8.0', mask: '255.255.255.0' }],
  }
  n.get('ispb')!.bgp = {
    asn: 200,
    neighbors: [{ ip: '198.51.100.1', remoteAs: 65001 }],
    networks: [],
  }

  return n
}

export const p4l3Config: ConfigureSpec = {
  build: dualIspLab,
  layout: [
    { id: 'lan', x: 50, y: 180, type: 'pc' as const, accent: 'var(--nq-beginner)' },
    { id: 'r1', x: 240, y: 180, type: 'router' as const },
    { id: 'ispa', x: 480, y: 80, type: 'router' as const },
    { id: 'ispb', x: 480, y: 280, type: 'router' as const },
    { id: 'web', x: 700, y: 80, type: 'server' as const, accent: 'var(--nq-ccnp)' },
  ],
  terminals: ['r1'],
  viewBox: { w: 800, h: 380 },
  tasks: [
    {
      id: 'bgp-peers',
      instruction: H(
        'R1 par BGP AS 65001 start karo — ISP-A (203.0.113.2, AS 100) ane ISP-B (198.51.100.2, AS 200) saathe eBGP peer.',
        'R1 पर BGP AS 65001 start करो — ISP-A (203.0.113.2, AS 100) और ISP-B (198.51.100.2, AS 200) से eBGP peer।',
        'Start BGP AS 65001 on R1 — eBGP peer with ISP-A (203.0.113.2, AS 100) and ISP-B (198.51.100.2, AS 200).',
      ),
      why: H(
        'Dual-homed design: 2 ISPs saathe eBGP — primary + backup. R1 AS 65001, ISP-A AS 100, ISP-B AS 200. Network statement thi tamaru prefix advertise karo.',
        'Dual-homed design: 2 ISPs से eBGP — primary + backup। R1 AS 65001, ISP-A AS 100, ISP-B AS 200। Network statement से अपना prefix advertise करो।',
        'Dual-homed design: eBGP with 2 ISPs — primary + backup. R1 AS 65001, ISP-A AS 100, ISP-B AS 200. Advertise your prefix with a network statement.',
      ),
      hints: [
        H('router bgp 65001 → neighbor statements + network', 'router bgp 65001 → neighbor statements + network', 'router bgp 65001 → neighbor + network'),
        H('ISP-A: neighbor 203.0.113.2 remote-as 100\nISP-B: neighbor 198.51.100.2 remote-as 200', 'ISP-A: neighbor 203.0.113.2 remote-as 100\nISP-B: neighbor 198.51.100.2 remote-as 200', 'ISP-A: neighbor 203.0.113.2 remote-as 100\nISP-B: neighbor 198.51.100.2 remote-as 200'),
        H('enable\nconf t\nrouter bgp 65001\nneighbor 203.0.113.2 remote-as 100\nneighbor 198.51.100.2 remote-as 200\nnetwork 10.1.0.0 mask 255.255.255.0', 'enable\nconf t\nrouter bgp 65001\nneighbor 203.0.113.2 remote-as 100\nneighbor 198.51.100.2 remote-as 200\nnetwork 10.1.0.0 mask 255.255.255.0', 'enable\nconf t\nrouter bgp 65001\nneighbor 203.0.113.2 remote-as 100\nneighbor 198.51.100.2 remote-as 200\nnetwork 10.1.0.0 mask 255.255.255.0'),
      ],
      check: (n) => (n.get('r1')?.bgp?.neighbors.length ?? 0) >= 2,
      done: H('R1 banne ISPs saathe BGP peer kare chhe', 'R1 दोनों ISPs से BGP peer करता है', 'R1 peers with both ISPs via BGP'),
    },
    {
      id: 'local-pref',
      instruction: H(
        'ISP-A ne primary banavo: ISP-A neighbor par local-preference 200 set karo (default 100).',
        'ISP-A को primary बनाओ: ISP-A neighbor पर local-preference 200 set करो (default 100)।',
        'Make ISP-A primary: set local-preference 200 on the ISP-A neighbor (default is 100).',
      ),
      why: H(
        'Local-Pref higher = better. BGP best-path selection ma LP Weight pachhi #2 chhe — AS-path length ke MED pehla. LP AS-wide share thay via iBGP.',
        'Local-Pref higher = better। BGP best-path selection में LP Weight के बाद #2 है — AS-path length या MED से पहले। LP AS-wide share होता है via iBGP।',
        'Higher Local-Pref wins. LP is #2 in BGP best-path selection (after weight) — before AS-path length or MED. LP is shared AS-wide via iBGP.',
      ),
      hints: [
        H('Higher LP = preferred path', 'Higher LP = preferred path', 'Higher LP = preferred path'),
        H('neighbor <ip> local-preference <value>', 'neighbor <ip> local-preference <value>', 'neighbor <ip> local-preference <value>'),
        H('neighbor 203.0.113.2 local-preference 200', 'neighbor 203.0.113.2 local-preference 200', 'neighbor 203.0.113.2 local-preference 200'),
      ],
      check: (n) => {
        const nb = n.get('r1')?.bgp?.neighbors.find(x => x.ip === '203.0.113.2')
        return (nb?.localPref ?? 100) > 100
      },
      done: H('ISP-A preferred (LP 200) — outbound traffic ISP-A thi jase', 'ISP-A preferred (LP 200) — outbound traffic ISP-A से जाएगा', 'ISP-A is preferred (LP 200) — outbound traffic goes via ISP-A'),
    },
    {
      id: 'prepend',
      instruction: H(
        'Inbound steering: ISP-B par AS-path prepend karo jethij baharni AS thi ISP-A thi shorter path dekhay.',
        'Inbound steering: ISP-B पर AS-path prepend करो ताकि बाहरी AS को ISP-A से shorter path दिखे।',
        'Inbound steering: add AS-path prepend on ISP-B so external ASes see ISP-A as the shorter path.',
      ),
      why: H(
        'Outbound LP thi control thayu. Inbound — bijji AS tamara pase kem aave? Longer AS-path = less preferred. ISP-B ne prepend karvathi return traffic ISP-A thi aavse.',
        'Outbound LP से control हुआ। Inbound — बाकी AS आप तक कैसे आएं? Longer AS-path = less preferred। ISP-B को prepend करने से return traffic ISP-A से आएगा।',
        'Outbound is controlled by LP. Inbound — how do other ASes reach you? Longer AS-path = less preferred. Prepending on ISP-B steers return traffic through ISP-A.',
      ),
      hints: [
        H('AS-path prepending ISP-B par — longer path = less preferred', 'AS-path prepending ISP-B पर — longer path = less preferred', 'AS-path prepending on ISP-B — longer = less preferred'),
        H('neighbor <ip> prepend <count>', 'neighbor <ip> prepend <count>', 'neighbor <ip> prepend <count>'),
        H('neighbor 198.51.100.2 prepend 2', 'neighbor 198.51.100.2 prepend 2', 'neighbor 198.51.100.2 prepend 2'),
      ],
      check: (n) => {
        const nb = n.get('r1')?.bgp?.neighbors.find(x => x.ip === '198.51.100.2')
        return (nb?.prepend ?? 0) > 0
      },
      done: H('ISP-B par prepend — inbound pan ISP-A preferred', 'ISP-B पर prepend — inbound भी ISP-A preferred', 'Prepend on ISP-B — inbound also prefers ISP-A'),
    },
    {
      id: 'verify',
      instruction: H(
        'LAN thi Internet (8.8.8.10) ne ping karo. show ip bgp thi path verify karo — ISP-A route best (>) hovi joiye.',
        'LAN से Internet (8.8.8.10) को ping करो। show ip bgp से path verify करो — ISP-A route best (>) होनी चाहिए।',
        'Ping Internet (8.8.8.10) from LAN. Verify with show ip bgp — ISP-A route should be best (>).',
      ),
      hints: [
        H('show ip bgp → LP column juo', 'show ip bgp → LP column देखो', 'show ip bgp → check LP column'),
        H('ISP-A path LP 200 = best (>)', 'ISP-A path LP 200 = best (>)', 'ISP-A path LP 200 = best (>)'),
        H('end\nping 8.8.8.10', 'end\nping 8.8.8.10', 'end\nping 8.8.8.10'),
      ],
      check: (n) => n.ping('lan', '8.8.8.10').ok,
      done: H('Dual-ISP BGP project — ISP-A primary, ISP-B backup!', 'Dual-ISP BGP project — ISP-A primary, ISP-B backup!', 'Dual-ISP BGP project — ISP-A primary, ISP-B backup!'),
    },
  ],
  success: H(
    'Dual-ISP BGP: Outbound = Local-Pref (higher wins, ISP-A 200 vs ISP-B 100). Inbound = AS-path prepending (longer on ISP-B = other ASes prefer ISP-A). Real-world: route-map thi apply, prefix-list thi filter, MD5 auth. ISP-A fail thaay to BGP auto-failover ISP-B par.',
    'Dual-ISP BGP: Outbound = Local-Pref (higher wins, ISP-A 200 vs ISP-B 100)। Inbound = AS-path prepending (longer on ISP-B = other ASes prefer ISP-A)। Real-world: route-map से apply, prefix-list से filter, MD5 auth। ISP-A fail हो तो BGP auto-failover ISP-B पर।',
    'Dual-ISP BGP: Outbound = Local-Pref (higher wins, ISP-A 200 vs ISP-B 100). Inbound = AS-path prepending (longer on ISP-B = other ASes prefer ISP-A). Real-world: apply via route-map, filter with prefix-list, MD5 auth. ISP-A failure triggers BGP auto-failover to ISP-B.',
  ),
}

import type { BreakSpec } from '../components/BreakStage'
import { Network } from '../engine/network'

/* ───────── b1l1 · two hosts on one cable, fully working ───────── */

function twoHosts() {
  const n = new Network()
  n.addDevice({ id: 'pc1', name: 'PC1', kind: 'pc', ifaces: ['e0'] })
  n.addDevice({ id: 'pc2', name: 'PC2', kind: 'pc', ifaces: ['e0'] })
  n.connect('pc1', 'e0', 'pc2', 'e0')
  const a = n.get('pc1')!.iface('e0')!
  a.ip = '192.168.1.10'
  a.mask = '255.255.255.0'
  const b = n.get('pc2')!.iface('e0')!
  b.ip = '192.168.1.20'
  b.mask = '255.255.255.0'
  return n
}

export const b1l1Break: BreakSpec = {
  build: twoHosts,
  layout: [
    { id: 'pc1', x: 250, y: 140, type: 'pc', accent: 'var(--nq-beginner)' },
    { id: 'pc2', x: 620, y: 140, type: 'pc', accent: 'var(--nq-ccna)' },
  ],
  viewBox: { w: 880, h: 280 },
  intro: {
    gu: 'બંને કમ્પ્યુટર અત્યારે બરાબર વાત કરે છે. હવે એક એક વસ્તુ બગાડો અને જુઓ કે ping ક્યાં અને કેમ અટકે છે. પહેલાં મનમાં ધારો, પછી ચકાસો — એ જ ખરી શીખવાની રીત છે.',
    hi: 'दोनों कंप्यूटर अभी ठीक से बात कर रहे हैं। अब एक-एक चीज बिगाड़ो और देखो कि ping कहां और क्यों रुकती है। पहले मन में अंदाजा लगाओ, फिर जांचो — असली सीखने का यही तरीका है।',
    en: 'The two computers are talking perfectly right now. Break one thing at a time and watch where — and why — the ping stops. Guess first, then test: that is where the learning happens.',
  },
  actions: [
    {
      id: 'shut-pc2',
      label: { gu: 'PC2 નું interface બંધ કરો (shutdown)', hi: 'PC2 का interface बंद करो (shutdown)', en: 'Shut down PC2 interface' },
      explain: {
        gu: 'PC2 ના e0 પર shutdown લખવા બરાબર.',
        hi: 'PC2 के e0 पर shutdown लिखने के बराबर।',
        en: 'The same as typing shutdown on PC2 e0.',
      },
      expect: {
        gu: 'લિંક લાલ થઈ. PC1 પાસે રસ્તો તો છે, પણ વાયરના સામે છેડે કોઈ સાંભળતું નથી.',
        hi: 'Link लाल हो गई। PC1 के पास रास्ता तो है, पर तार के सामने वाले छोर पर कोई सुन नहीं रहा।',
        en: 'The link turned red. PC1 still has a path, but nothing at the far end is listening.',
      },
      apply: (n) => {
        n.get('pc2')!.iface('e0')!.shutdown = true
        n.rev++
      },
      revert: (n) => {
        n.get('pc2')!.iface('e0')!.shutdown = false
        n.rev++
      },
    },
    {
      id: 'cut',
      label: { gu: 'વાયર કાપો', hi: 'तार काटो', en: 'Cut the cable' },
      explain: {
        gu: 'બંને છેડે બધું બરાબર છે — ખાલી વચ્ચેનો વાયર તૂટેલો છે.',
        hi: 'दोनों छोर ठीक से लगे हैं — बस बीच का तार कटा है।',
        en: 'Both ends are configured fine — only the cable between them is cut.',
      },
      expect: {
        gu: 'બંને interfaces "ચાલુ" છે છતાં ping નથી જતી. એટલે જ ફિલ્ડમાં સૌથી પહેલાં વાયર તપાસાય છે.',
        hi: 'दोनों interfaces "चालू" हैं फिर भी ping नहीं जाती। इसीलिए field में सबसे पहले तार ही जांचा जाता है।',
        en: 'Both interfaces are still "on" yet nothing passes. This is exactly why the cable is the first thing checked in the field.',
      },
      apply: (n) => n.setLinkCut('pc1', 'e0', true),
      revert: (n) => n.setLinkCut('pc1', 'e0', false),
    },
    {
      id: 'wrong-subnet',
      label: { gu: 'PC2 ને બીજા network માં ખસેડો', hi: 'PC2 को दूसरे network में ले जाओ', en: 'Move PC2 into a different network' },
      explain: {
        gu: 'PC2 નું સરનામું 10.0.0.20 કરી દો — વાયર એ જ, સરનામું જુદું.',
        hi: 'PC2 का पता 10.0.0.20 कर दो — तार वही, पता अलग।',
        en: 'Change PC2 to 10.0.0.20 — same cable, different address.',
      },
      expect: {
        gu: 'વાયર જોડાયેલો હોવા છતાં PC1 કહે છે "રસ્તો જ નથી". સરનામું જ નેટવર્ક નક્કી કરે છે, વાયર નહીં.',
        hi: 'तार जुड़ा है फिर भी PC1 कहता है "रास्ता ही नहीं"। पता ही network तय करता है, तार नहीं।',
        en: 'The cable is fine, yet PC1 says there is no route at all. The address decides the network, not the wire.',
      },
      apply: (n) => {
        n.get('pc2')!.iface('e0')!.ip = '10.0.0.20'
        n.rev++
      },
      revert: (n) => {
        n.get('pc2')!.iface('e0')!.ip = '192.168.1.20'
        n.rev++
      },
    },
  ],
  probes: [
    {
      id: 'p1',
      from: 'pc1',
      to: 'pc2',
      destIp: '192.168.1.20',
      label: { gu: 'PC1 → PC2 ping', hi: 'PC1 → PC2 ping', en: 'ping PC1 → PC2' },
    },
  ],
}

/* ───────── n3l3 · static routing, fully working ───────── */

export function routedPairConfigured() {
  const n = new Network()
  n.addDevice({ id: 'pc1', name: 'PC1', kind: 'pc', ifaces: ['e0'] })
  n.addDevice({ id: 'r1', name: 'R1', kind: 'router', ifaces: ['Gi0/0', 'Gi0/1'] })
  n.addDevice({ id: 'r2', name: 'R2', kind: 'router', ifaces: ['Gi0/0', 'Gi0/1'] })
  n.addDevice({ id: 'pc2', name: 'PC2', kind: 'pc', ifaces: ['e0'] })

  n.connect('pc1', 'e0', 'r1', 'Gi0/0')
  n.connect('r1', 'Gi0/1', 'r2', 'Gi0/1')
  n.connect('r2', 'Gi0/0', 'pc2', 'e0')

  const set = (id: string, ifn: string, ip: string, mask: string) => {
    const i = n.get(id)!.iface(ifn)!
    i.ip = ip
    i.mask = mask
    i.shutdown = false
  }
  set('pc1', 'e0', '192.168.1.10', '255.255.255.0')
  set('r1', 'Gi0/0', '192.168.1.1', '255.255.255.0')
  set('r1', 'Gi0/1', '10.0.0.1', '255.255.255.252')
  set('r2', 'Gi0/1', '10.0.0.2', '255.255.255.252')
  set('r2', 'Gi0/0', '192.168.2.1', '255.255.255.0')
  set('pc2', 'e0', '192.168.2.10', '255.255.255.0')

  n.get('pc1')!.defaultGateway = '192.168.1.1'
  n.get('pc2')!.defaultGateway = '192.168.2.1'
  n.get('r1')!.staticRoutes.push({
    prefix: '192.168.2.0',
    mask: '255.255.255.0',
    nextHop: '10.0.0.2',
    ad: 1,
  })
  n.get('r2')!.staticRoutes.push({
    prefix: '192.168.1.0',
    mask: '255.255.255.0',
    nextHop: '10.0.0.1',
    ad: 1,
  })
  return n
}

export const n3l3Break: BreakSpec = {
  build: routedPairConfigured,
  layout: [
    { id: 'pc1', x: 105, y: 140, type: 'pc', accent: 'var(--nq-beginner)' },
    { id: 'r1', x: 330, y: 140, type: 'router' },
    { id: 'r2', x: 560, y: 140, type: 'router' },
    { id: 'pc2', x: 775, y: 140, type: 'pc', accent: 'var(--nq-ccnp)' },
  ],
  viewBox: { w: 880, h: 280 },
  intro: {
    gu: 'આખું નેટવર્ક અત્યારે ચાલે છે: PC1 થી PC2 સુધી ping જાય છે. હવે એક એક ખામી નાખો. દરેક વખતે પહેલાં ધારો કે packet ક્યાં અટકશે, પછી ping ચલાવીને જુઓ — અને નીચે બંને routers ના routing tables બદલાતા જુઓ.',
    hi: 'पूरा network अभी चल रहा है: PC1 से PC2 तक ping जा रही है। अब एक-एक गलती डालो। हर बार पहले अंदाजा लगाओ कि packet कहां रुकेगा, फिर ping चलाकर देखो — और नीचे दोनों routers की routing tables बदलते देखो।',
    en: 'The whole network works right now: PC1 reaches PC2. Now inject one fault at a time. Each time, predict where the packet will stop before you run the ping — and watch both routing tables change below.',
  },
  actions: [
    {
      id: 'no-return',
      label: { gu: 'R2 પરથી પાછો રસ્તો કાઢી નાખો', hi: 'R2 से वापसी का रास्ता हटाओ', en: 'Delete the return route on R2' },
      explain: {
        gu: 'R2 પર: no ip route 192.168.1.0 255.255.255.0 10.0.0.1',
        hi: 'R2 पर: no ip route 192.168.1.0 255.255.255.0 10.0.0.1',
        en: 'On R2: no ip route 192.168.1.0 255.255.255.0 10.0.0.1',
      },
      expect: {
        gu: 'આ સૌથી કપટી ભૂલ છે. Packet PC2 સુધી પહોંચી જાય છે — રસ્તો સાચો છે — પણ જવાબ પાછો આવી શકતો નથી, એટલે ping નિષ્ફળ દેખાય છે. હંમેશાં બંને દિશા તપાસો.',
        hi: 'यह सबसे चालाक गलती है। Packet PC2 तक पहुंच जाता है — रास्ता सही है — पर जवाब वापस नहीं आ सकता, इसलिए ping fail दिखती है। हमेशा दोनों दिशाएं जांचो।',
        en: 'This is the sneakiest fault of all. The packet does reach PC2 — the forward path is fine — but the reply cannot get home, so the ping still fails. Always check both directions.',
      },
      apply: (n) => {
        n.get('r2')!.staticRoutes = n.get('r2')!.staticRoutes.filter((r) => r.prefix !== '192.168.1.0')
        n.rev++
      },
      revert: (n) => {
        n.get('r2')!.staticRoutes.push({
          prefix: '192.168.1.0',
          mask: '255.255.255.0',
          nextHop: '10.0.0.1',
          ad: 1,
        })
        n.rev++
      },
    },
    {
      id: 'no-forward',
      label: { gu: 'R1 પરથી આગળનો રસ્તો કાઢી નાખો', hi: 'R1 से आगे का रास्ता हटाओ', en: 'Delete the forward route on R1' },
      explain: {
        gu: 'R1 પર: no ip route 192.168.2.0 255.255.255.0 10.0.0.2',
        hi: 'R1 पर: no ip route 192.168.2.0 255.255.255.0 10.0.0.2',
        en: 'On R1: no ip route 192.168.2.0 255.255.255.0 10.0.0.2',
      },
      expect: {
        gu: 'હવે packet R1 થી આગળ જ નથી વધતું. R1 ના routing table માંથી S વાળી લાઈન ગાયબ થઈ ગઈ એ નીચે જુઓ.',
        hi: 'अब packet R1 से आगे ही नहीं बढ़ता। R1 की routing table से S वाली लाइन गायब हो गई, वह नीचे देखो।',
        en: 'Now the packet gets no further than R1. Look below: the S line has vanished from R1 routing table.',
      },
      apply: (n) => {
        n.get('r1')!.staticRoutes = n.get('r1')!.staticRoutes.filter((r) => r.prefix !== '192.168.2.0')
        n.rev++
      },
      revert: (n) => {
        n.get('r1')!.staticRoutes.push({
          prefix: '192.168.2.0',
          mask: '255.255.255.0',
          nextHop: '10.0.0.2',
          ad: 1,
        })
        n.rev++
      },
    },
    {
      id: 'shut-wan',
      label: { gu: 'R1 નું Gi0/1 બંધ કરો', hi: 'R1 का Gi0/1 बंद करो', en: 'Shut down R1 Gi0/1' },
      explain: {
        gu: 'બંને routers ને જોડતી લિંકનો દરવાજો બંધ.',
        hi: 'दोनों routers को जोड़ने वाली link का दरवाजा बंद।',
        en: 'Close the door on the link that joins the two routers.',
      },
      expect: {
        gu: 'લિંક લાલ થઈ, અને R1 ના table માંથી 10.0.0.0/30 નો connected route પણ ગાયબ થયો — interface બંધ થતાં એનો route પણ જાય છે.',
        hi: 'Link लाल हो गई, और R1 की table से 10.0.0.0/30 का connected route भी गायब हो गया — interface बंद होते ही उसका route भी चला जाता है।',
        en: 'The link turned red, and the 10.0.0.0/30 connected route disappeared from R1 as well — when an interface goes down, its route goes with it.',
      },
      apply: (n) => {
        n.get('r1')!.iface('Gi0/1')!.shutdown = true
        n.rev++
      },
      revert: (n) => {
        n.get('r1')!.iface('Gi0/1')!.shutdown = false
        n.rev++
      },
    },
    {
      id: 'bad-mask',
      label: { gu: 'R2 ના LAN પર ખોટો mask', hi: 'R2 के LAN पर गलत mask', en: 'Wrong mask on the R2 LAN' },
      explain: {
        gu: 'R2 Gi0/0 નો mask 255.255.255.0 ને બદલે 255.255.255.252 કરી દો.',
        hi: 'R2 Gi0/0 का mask 255.255.255.0 की जगह 255.255.255.252 कर दो।',
        en: 'Change the R2 Gi0/0 mask from 255.255.255.0 to 255.255.255.252.',
      },
      expect: {
        gu: 'Packet R2 સુધી પહોંચે છે, પણ R2 ના મતે PC2 (192.168.2.10) હવે એના LAN માં છે જ નહીં. બધું "ચાલુ" દેખાય છે છતાં ચાલતું નથી — mask ની ભૂલ આવી જ હોય છે.',
        hi: 'Packet R2 तक पहुंचता है, पर R2 के हिसाब से PC2 (192.168.2.10) अब उसके LAN में है ही नहीं। सब "चालू" दिखता है फिर भी चल नहीं रहा — mask की गलती ऐसी ही दिखती है।',
        en: 'The packet reaches R2, but as far as R2 is concerned PC2 (192.168.2.10) is no longer on its LAN. Everything looks up and nothing works — mask mistakes always look like this.',
      },
      apply: (n) => {
        n.get('r2')!.iface('Gi0/0')!.mask = '255.255.255.252'
        n.rev++
      },
      revert: (n) => {
        n.get('r2')!.iface('Gi0/0')!.mask = '255.255.255.0'
        n.rev++
      },
    },
  ],
  probes: [
    {
      id: 'end',
      from: 'pc1',
      to: 'pc2',
      destIp: '192.168.2.10',
      label: { gu: 'PC1 → PC2', hi: 'PC1 → PC2', en: 'ping PC1 → PC2' },
    },
    {
      id: 'gw',
      from: 'pc1',
      to: 'r1',
      destIp: '192.168.1.1',
      label: { gu: 'PC1 → પોતાનું gateway', hi: 'PC1 → अपना gateway', en: 'ping PC1 → its gateway' },
    },
    {
      id: 'wan',
      from: 'r1',
      to: 'r2',
      destIp: '10.0.0.2',
      label: { gu: 'R1 → R2 (WAN લિંક)', hi: 'R1 → R2 (WAN link)', en: 'ping R1 → R2 (WAN link)' },
    },
  ],
}

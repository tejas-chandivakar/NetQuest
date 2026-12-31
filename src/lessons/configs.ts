import type { ConfigureSpec } from '../components/ConfigureStage'
import { Network } from '../engine/network'

/* ───────── b1l1 · two computers on one cable ───────── */

export const b1l1Config: ConfigureSpec = {
  build: () => {
    const n = new Network()
    n.addDevice({ id: 'pc1', name: 'PC1', kind: 'pc', ifaces: ['e0'] })
    n.addDevice({ id: 'pc2', name: 'PC2', kind: 'pc', ifaces: ['e0'] })
    n.connect('pc1', 'e0', 'pc2', 'e0')
    return n
  },
  layout: [
    { id: 'pc1', x: 240, y: 150, type: 'pc', accent: 'var(--nq-beginner)' },
    { id: 'pc2', x: 620, y: 150, type: 'pc', accent: 'var(--nq-ccna)' },
  ],
  terminals: ['pc1', 'pc2'],
  viewBox: { w: 860, h: 300 },
  tasks: [
    {
      id: 'pc1-ip',
      instruction: {
        gu: 'PC1 ને સરનામું આપો: 192.168.1.10 / 255.255.255.0',
        hi: 'PC1 को पता दो: 192.168.1.10 / 255.255.255.0',
        en: 'Give PC1 the address 192.168.1.10 / 255.255.255.0',
      },
      why: {
        gu: 'વાયર તો જોડાયેલો છે, પણ સરનામા વગર કોઈ સંદેશ મોકલી શકાય નહીં.',
        hi: 'तार तो जुड़ा है, पर पते के बिना कोई संदेश नहीं भेजा जा सकता।',
        en: 'The cable is already connected, but without an address no message can be sent.',
      },
      hints: [
        {
          gu: 'પહેલાં configure mode માં જવું પડશે, પછી interface e0 પસંદ કરવું પડશે.',
          hi: 'पहले configure mode में जाना होगा, फिर interface e0 चुनना होगा।',
          en: 'First get into configuration mode, then select interface e0.',
        },
        {
          gu: 'enable → configure terminal → interface e0 → ip address <IP> <MASK>',
          hi: 'enable → configure terminal → interface e0 → ip address <IP> <MASK>',
          en: 'enable → configure terminal → interface e0 → ip address <IP> <MASK>',
        },
        {
          gu: 'enable\nconfigure terminal\ninterface e0\nip address 192.168.1.10 255.255.255.0',
          hi: 'enable\nconfigure terminal\ninterface e0\nip address 192.168.1.10 255.255.255.0',
          en: 'enable\nconfigure terminal\ninterface e0\nip address 192.168.1.10 255.255.255.0',
        },
      ],
      check: (n) => {
        const i = n.get('pc1')?.iface('e0')
        return i?.ip === '192.168.1.10' && i?.mask === '255.255.255.0' && !i.shutdown
      },
      done: { gu: 'PC1 પાસે સરનામું છે', hi: 'PC1 के पास पता है', en: 'PC1 has an address' },
    },
    {
      id: 'pc2-ip',
      instruction: {
        gu: 'PC2 પર જાઓ અને એને 192.168.1.20 / 255.255.255.0 આપો',
        hi: 'PC2 पर जाओ और उसे 192.168.1.20 / 255.255.255.0 दो',
        en: 'Switch to PC2 and give it 192.168.1.20 / 255.255.255.0',
      },
      why: {
        gu: 'ઉપરના PC2 ટેબ પર ક્લિક કરો — દરેક ડિવાઇસનું પોતાનું console હોય છે.',
        hi: 'ऊपर PC2 टैब पर क्लिक करो — हर डिवाइस का अपना console होता है।',
        en: 'Click the PC2 tab above — every device has its own console.',
      },
      hints: [
        { gu: 'PC2 ટેબ પર ક્લિક કરો, પછી એ જ ચાર કમાન્ડ.', hi: 'PC2 टैब पर क्लिक करो, फिर वही चार कमांड।', en: 'Click the PC2 tab, then the same four commands.' },
        { gu: 'બંને એક જ network માં હોવા જોઈએ: 192.168.1.x', hi: 'दोनों एक ही network में होने चाहिए: 192.168.1.x', en: 'Both must sit in the same network: 192.168.1.x' },
        {
          gu: 'enable\nconfigure terminal\ninterface e0\nip address 192.168.1.20 255.255.255.0',
          hi: 'enable\nconfigure terminal\ninterface e0\nip address 192.168.1.20 255.255.255.0',
          en: 'enable\nconfigure terminal\ninterface e0\nip address 192.168.1.20 255.255.255.0',
        },
      ],
      check: (n) => {
        const i = n.get('pc2')?.iface('e0')
        return i?.ip === '192.168.1.20' && i?.mask === '255.255.255.0' && !i.shutdown
      },
      done: { gu: 'PC2 પાસે સરનામું છે', hi: 'PC2 के पास पता है', en: 'PC2 has an address' },
    },
    {
      id: 'ping',
      instruction: {
        gu: 'PC1 પરથી PC2 ને ping કરો',
        hi: 'PC1 से PC2 को ping करो',
        en: 'From PC1, ping PC2',
      },
      why: {
        gu: 'Ping એ નેટવર્કનું "હેલો, સંભળાય છે?" છે.',
        hi: 'Ping network का "हेलो, सुनाई दे रहा है?" है।',
        en: 'Ping is the network way of asking "hello, can you hear me?"',
      },
      hints: [
        { gu: 'PC1 ટેબ પર જાઓ. Config mode માંથી બહાર નીકળવું પડશે (end).', hi: 'PC1 टैब पर जाओ। Config mode से बाहर निकलना पड़ेगा (end)।', en: 'Go to the PC1 tab. You need to leave config mode first (end).' },
        { gu: 'end → ping <PC2 નું સરનામું>', hi: 'end → ping <PC2 का पता>', en: 'end → ping <PC2 address>' },
        { gu: 'end\nping 192.168.1.20', hi: 'end\nping 192.168.1.20', en: 'end\nping 192.168.1.20' },
      ],
      check: (n) => {
        const a = n.get('pc1')?.iface('e0')
        const b = n.get('pc2')?.iface('e0')
        if (!a?.ip || !b?.ip) return false
        return n.ping('pc1', '192.168.1.20').ok
      },
      done: { gu: 'Ping સફળ — બંને વાત કરે છે', hi: 'Ping सफल — दोनों बात कर रहे हैं', en: 'Ping works — they are talking' },
    },
  ],
  success: {
    gu: 'તમે હમણાં જ તમારું પહેલું નેટવર્ક જાતે configure કર્યું. હવે અજમાવી જુઓ: PC2 પર જઈને interface e0 માં shutdown લખો — અને ઉપરની લિંક લાલ થતી અને ping તૂટતી જુઓ.',
    hi: 'तुमने अभी अपना पहला network हाथ से configure किया। अब आजमाओ: PC2 पर जाकर interface e0 में shutdown लिखो — और ऊपर link लाल होती तथा ping टूटती देखो।',
    en: 'You just configured your first network by hand. Now try this: go to PC2, enter interface e0 and type shutdown — watch the link above turn red and the ping break.',
  },
}

/* ───────── n3l3 · static routing across two routers ───────── */

export const n3l3Config: ConfigureSpec = {
  build: () => {
    const n = new Network()
    n.addDevice({ id: 'pc1', name: 'PC1', kind: 'pc', ifaces: ['e0'] })
    n.addDevice({ id: 'r1', name: 'R1', kind: 'router', ifaces: ['Gi0/0', 'Gi0/1'] })
    n.addDevice({ id: 'r2', name: 'R2', kind: 'router', ifaces: ['Gi0/0', 'Gi0/1'] })
    n.addDevice({ id: 'pc2', name: 'PC2', kind: 'pc', ifaces: ['e0'] })

    n.connect('pc1', 'e0', 'r1', 'Gi0/0')
    n.connect('r1', 'Gi0/1', 'r2', 'Gi0/1')
    n.connect('r2', 'Gi0/0', 'pc2', 'e0')

    // the two hosts are pre-configured; the routers are yours to build
    const pc1 = n.get('pc1')!.iface('e0')!
    pc1.ip = '192.168.1.10'
    pc1.mask = '255.255.255.0'
    n.get('pc1')!.defaultGateway = '192.168.1.1'

    const pc2 = n.get('pc2')!.iface('e0')!
    pc2.ip = '192.168.2.10'
    pc2.mask = '255.255.255.0'
    n.get('pc2')!.defaultGateway = '192.168.2.1'

    return n
  },
  layout: [
    { id: 'pc1', x: 105, y: 150, type: 'pc', accent: 'var(--nq-beginner)' },
    { id: 'r1', x: 330, y: 150, type: 'router' },
    { id: 'r2', x: 560, y: 150, type: 'router' },
    { id: 'pc2', x: 775, y: 150, type: 'pc', accent: 'var(--nq-ccnp)' },
  ],
  terminals: ['r1', 'r2', 'pc1'],
  viewBox: { w: 880, h: 300 },
  tasks: [
    {
      id: 'r1-lan',
      instruction: {
        gu: 'R1 નું Gi0/0 (LAN બાજુ) ચાલુ કરો: 192.168.1.1 / 255.255.255.0',
        hi: 'R1 का Gi0/0 (LAN तरफ) चालू करो: 192.168.1.1 / 255.255.255.0',
        en: 'Bring up R1 Gi0/0 (the LAN side): 192.168.1.1 / 255.255.255.0',
      },
      why: {
        gu: 'PC1 નું default gateway આ જ સરનામું છે — એટલે R1 એ સરનામું ધારણ કરે તો જ PC1 બહાર જઈ શકે.',
        hi: 'PC1 का default gateway यही पता है — इसलिए R1 के पास यह पता आते ही PC1 बाहर जा सकता है।',
        en: "PC1's default gateway is this address — PC1 can only leave its LAN once R1 owns it.",
      },
      hints: [
        {
          gu: 'Router ના interfaces by default બંધ હોય છે. સરનામું આપ્યા પછી no shutdown ભૂલશો નહીં.',
          hi: 'Router के interfaces by default बंद होते हैं। पता देने के बाद no shutdown मत भूलना।',
          en: 'Router interfaces are shut by default. Do not forget no shutdown after the address.',
        },
        {
          gu: 'enable → conf t → interface Gi0/0 → ip address … → no shutdown',
          hi: 'enable → conf t → interface Gi0/0 → ip address … → no shutdown',
          en: 'enable → conf t → interface Gi0/0 → ip address … → no shutdown',
        },
        {
          gu: 'enable\nconf t\ninterface Gi0/0\nip address 192.168.1.1 255.255.255.0\nno shutdown',
          hi: 'enable\nconf t\ninterface Gi0/0\nip address 192.168.1.1 255.255.255.0\nno shutdown',
          en: 'enable\nconf t\ninterface Gi0/0\nip address 192.168.1.1 255.255.255.0\nno shutdown',
        },
      ],
      check: (n) => {
        const i = n.get('r1')?.iface('Gi0/0')
        return i?.ip === '192.168.1.1' && i?.mask === '255.255.255.0' && !i.shutdown
      },
      done: { gu: 'R1 Gi0/0 ચાલુ છે', hi: 'R1 Gi0/0 चालू है', en: 'R1 Gi0/0 is up' },
    },
    {
      id: 'r1-wan',
      instruction: {
        gu: 'R1 નું Gi0/1 (R2 તરફની લિંક): 10.0.0.1 / 255.255.255.252',
        hi: 'R1 का Gi0/1 (R2 की तरफ की link): 10.0.0.1 / 255.255.255.252',
        en: 'R1 Gi0/1 (the link toward R2): 10.0.0.1 / 255.255.255.252',
      },
      why: {
        gu: '/30 એટલે ફક્ત બે વાપરી શકાય એવાં સરનામાં — બે router ને જોડતી લિંક માટે બરાબર એટલું જ જોઈએ.',
        hi: '/30 यानी सिर्फ दो इस्तेमाल लायक पते — दो router को जोड़ने वाली link के लिए बस इतना ही चाहिए।',
        en: 'A /30 gives exactly two usable addresses — precisely what a link between two routers needs.',
      },
      hints: [
        { gu: 'બીજું interface પસંદ કરો અને એ જ ત્રણ પગલાં.', hi: 'दूसरा interface चुनो और वही तीन कदम।', en: 'Select the other interface and repeat the same three steps.' },
        { gu: 'interface Gi0/1 → ip address 10.0.0.1 255.255.255.252 → no shutdown', hi: 'interface Gi0/1 → ip address 10.0.0.1 255.255.255.252 → no shutdown', en: 'interface Gi0/1 → ip address 10.0.0.1 255.255.255.252 → no shutdown' },
        {
          gu: 'interface Gi0/1\nip address 10.0.0.1 255.255.255.252\nno shutdown',
          hi: 'interface Gi0/1\nip address 10.0.0.1 255.255.255.252\nno shutdown',
          en: 'interface Gi0/1\nip address 10.0.0.1 255.255.255.252\nno shutdown',
        },
      ],
      check: (n) => {
        const i = n.get('r1')?.iface('Gi0/1')
        return i?.ip === '10.0.0.1' && i?.mask === '255.255.255.252' && !i.shutdown
      },
      done: { gu: 'R1 Gi0/1 ચાલુ છે', hi: 'R1 Gi0/1 चालू है', en: 'R1 Gi0/1 is up' },
    },
    {
      id: 'r2-wan',
      instruction: {
        gu: 'R2 ટેબ પર જાઓ. Gi0/1: 10.0.0.2 / 255.255.255.252',
        hi: 'R2 टैब पर जाओ। Gi0/1: 10.0.0.2 / 255.255.255.252',
        en: 'Switch to the R2 tab. Gi0/1: 10.0.0.2 / 255.255.255.252',
      },
      why: {
        gu: 'બંને છેડા એક જ /30 માં હોવા જોઈએ, નહીંતર લિંક ઉપર તો દેખાશે પણ વાત નહીં થાય.',
        hi: 'दोनों छोर एक ही /30 में होने चाहिए, नहीं तो link ऊपर तो दिखेगी पर बात नहीं होगी।',
        en: 'Both ends must sit in the same /30, otherwise the link looks up but nothing passes.',
      },
      hints: [
        { gu: 'ઉપરના R2 ટેબ પર ક્લિક કરો.', hi: 'ऊपर R2 टैब पर क्लिक करो।', en: 'Click the R2 tab above.' },
        { gu: 'enable → conf t → interface Gi0/1 → …', hi: 'enable → conf t → interface Gi0/1 → …', en: 'enable → conf t → interface Gi0/1 → …' },
        {
          gu: 'enable\nconf t\ninterface Gi0/1\nip address 10.0.0.2 255.255.255.252\nno shutdown',
          hi: 'enable\nconf t\ninterface Gi0/1\nip address 10.0.0.2 255.255.255.252\nno shutdown',
          en: 'enable\nconf t\ninterface Gi0/1\nip address 10.0.0.2 255.255.255.252\nno shutdown',
        },
      ],
      check: (n) => {
        const i = n.get('r2')?.iface('Gi0/1')
        return i?.ip === '10.0.0.2' && i?.mask === '255.255.255.252' && !i.shutdown
      },
      done: { gu: 'R2 Gi0/1 ચાલુ છે — લિંક જીવંત', hi: 'R2 Gi0/1 चालू है — link जीवित', en: 'R2 Gi0/1 is up — the link is alive' },
    },
    {
      id: 'r2-lan',
      instruction: {
        gu: 'R2 નું Gi0/0 (PC2 ની બાજુ): 192.168.2.1 / 255.255.255.0',
        hi: 'R2 का Gi0/0 (PC2 की तरफ): 192.168.2.1 / 255.255.255.0',
        en: 'R2 Gi0/0 (the PC2 side): 192.168.2.1 / 255.255.255.0',
      },
      hints: [
        { gu: 'PC2 નું gateway 192.168.2.1 છે.', hi: 'PC2 का gateway 192.168.2.1 है।', en: "PC2's gateway is 192.168.2.1." },
        { gu: 'interface Gi0/0 → ip address 192.168.2.1 255.255.255.0 → no shutdown', hi: 'interface Gi0/0 → ip address 192.168.2.1 255.255.255.0 → no shutdown', en: 'interface Gi0/0 → ip address 192.168.2.1 255.255.255.0 → no shutdown' },
        {
          gu: 'interface Gi0/0\nip address 192.168.2.1 255.255.255.0\nno shutdown',
          hi: 'interface Gi0/0\nip address 192.168.2.1 255.255.255.0\nno shutdown',
          en: 'interface Gi0/0\nip address 192.168.2.1 255.255.255.0\nno shutdown',
        },
      ],
      check: (n) => {
        const i = n.get('r2')?.iface('Gi0/0')
        return i?.ip === '192.168.2.1' && i?.mask === '255.255.255.0' && !i.shutdown
      },
      done: { gu: 'R2 Gi0/0 ચાલુ છે', hi: 'R2 Gi0/0 चालू है', en: 'R2 Gi0/0 is up' },
    },
    {
      id: 'r1-route',
      instruction: {
        gu: 'R1 ને 192.168.2.0/24 સુધીનો રસ્તો શીખવો (via 10.0.0.2)',
        hi: 'R1 को 192.168.2.0/24 तक का रास्ता सिखाओ (via 10.0.0.2)',
        en: 'Teach R1 the way to 192.168.2.0/24 (via 10.0.0.2)',
      },
      why: {
        gu: 'Router ફક્ત પોતાની સાથે સીધાં જોડાયેલાં networks જાણે છે. દૂરનું network એને કહેવું પડે.',
        hi: 'Router सिर्फ अपने से सीधे जुड़े networks जानता है। दूर का network उसे बताना पड़ता है।',
        en: 'A router only knows the networks directly attached to it. Anything further away must be taught.',
      },
      hints: [
        { gu: 'આ global config માં લખાય છે, interface માં નહીં. (end કે exit કરીને conf t માં આવો.)', hi: 'यह global config में लिखा जाता है, interface में नहीं। (end या exit करके conf t में आओ।)', en: 'This goes in global config, not under an interface. (exit back to conf t.)' },
        { gu: 'ip route <network> <mask> <next-hop>', hi: 'ip route <network> <mask> <next-hop>', en: 'ip route <network> <mask> <next-hop>' },
        { gu: 'exit\nip route 192.168.2.0 255.255.255.0 10.0.0.2', hi: 'exit\nip route 192.168.2.0 255.255.255.0 10.0.0.2', en: 'exit\nip route 192.168.2.0 255.255.255.0 10.0.0.2' },
      ],
      check: (n) =>
        !!n
          .get('r1')
          ?.staticRoutes.some(
            (r) => r.prefix === '192.168.2.0' && r.mask === '255.255.255.0' && r.nextHop === '10.0.0.2',
          ),
      done: { gu: 'R1 જાણે છે કે 192.168.2.0 ક્યાં છે', hi: 'R1 जानता है कि 192.168.2.0 कहां है', en: 'R1 knows where 192.168.2.0 lives' },
    },
    {
      id: 'r2-route',
      instruction: {
        gu: 'R2 ને પાછો રસ્તો શીખવો: 192.168.1.0/24 via 10.0.0.1',
        hi: 'R2 को वापसी का रास्ता सिखाओ: 192.168.1.0/24 via 10.0.0.1',
        en: 'Teach R2 the way back: 192.168.1.0/24 via 10.0.0.1',
      },
      why: {
        gu: 'જવાબ પણ પાછો આવવો જોઈએ. એક જ દિશાનો રસ્તો હોય તો ping કદી સફળ ન થાય — આ સૌથી સામાન્ય ભૂલ છે.',
        hi: 'जवाब भी वापस आना चाहिए। सिर्फ एक दिशा का रास्ता हो तो ping कभी सफल नहीं होती — यह सबसे आम गलती है।',
        en: 'The reply has to get back too. With a route in only one direction a ping never succeeds — this is the single most common mistake.',
      },
      hints: [
        { gu: 'R2 ટેબ પર જાઓ અને એનું ઊલટું લખો.', hi: 'R2 टैब पर जाओ और उसका उल्टा लिखो।', en: 'Go to the R2 tab and write the mirror image.' },
        { gu: 'ip route 192.168.1.0 … <R1 નું 10.0.0.x સરનામું>', hi: 'ip route 192.168.1.0 … <R1 का 10.0.0.x पता>', en: 'ip route 192.168.1.0 … <R1 address on the 10.0.0.x link>' },
        { gu: 'ip route 192.168.1.0 255.255.255.0 10.0.0.1', hi: 'ip route 192.168.1.0 255.255.255.0 10.0.0.1', en: 'ip route 192.168.1.0 255.255.255.0 10.0.0.1' },
      ],
      check: (n) =>
        !!n
          .get('r2')
          ?.staticRoutes.some(
            (r) => r.prefix === '192.168.1.0' && r.mask === '255.255.255.0' && r.nextHop === '10.0.0.1',
          ),
      done: { gu: 'R2 પાસે પાછો રસ્તો છે', hi: 'R2 के पास वापसी का रास्ता है', en: 'R2 has the return path' },
    },
    {
      id: 'end-to-end',
      instruction: {
        gu: 'PC1 ટેબ પરથી PC2 (192.168.2.10) ને ping કરો',
        hi: 'PC1 टैब से PC2 (192.168.2.10) को ping करो',
        en: 'From the PC1 tab, ping PC2 at 192.168.2.10',
      },
      hints: [
        { gu: 'PC1 ટેબ પર જાઓ.', hi: 'PC1 टैब पर जाओ।', en: 'Switch to the PC1 tab.' },
        { gu: 'enable → ping <PC2 નું સરનામું>', hi: 'enable → ping <PC2 का पता>', en: 'enable → ping <PC2 address>' },
        { gu: 'enable\nping 192.168.2.10', hi: 'enable\nping 192.168.2.10', en: 'enable\nping 192.168.2.10' },
      ],
      check: (n) => n.ping('pc1', '192.168.2.10').ok,
      done: { gu: 'બંને LAN વચ્ચે ping ચાલે છે', hi: 'दोनों LAN के बीच ping चल रही है', en: 'The two LANs can reach each other' },
    },
  ],
  success: {
    gu: 'બે અલગ networks હવે એકબીજા સાથે વાત કરે છે — અને એ તમે જાતે જોડ્યાં. હવે તોડીને જુઓ: R2 પર "no ip route 192.168.1.0 255.255.255.0 10.0.0.1" લખો અને ફરી ping કરો. Packet જશે, પણ જવાબ પાછો નહીં આવે — એટલે ping નિષ્ફળ જશે. આ જ એક દિશાના રસ્તાની ભૂલ છે.',
    hi: 'दो अलग networks अब एक-दूसरे से बात कर रहे हैं — और यह तुमने हाथ से जोड़ा। अब तोड़कर देखो: R2 पर "no ip route 192.168.1.0 255.255.255.0 10.0.0.1" लिखो और फिर ping करो। Packet जाएगा, पर जवाब वापस नहीं आएगा — इसलिए ping fail होगी। यही एक दिशा के रास्ते वाली गलती है।',
    en: 'Two separate networks are now talking to each other, and you joined them by hand. Now break it: on R2 type "no ip route 192.168.1.0 255.255.255.0 10.0.0.1" and ping again. The packet gets there, but the reply has no way home — so the ping fails. That is the one-way-route mistake.',
  },
}

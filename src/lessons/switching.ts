import type { ConfigureSpec } from '../components/ConfigureStage'
import type { BreakSpec } from '../components/BreakStage'
import { Network, type Device } from '../engine/network'

/* ───────── shared builders ───────── */

function host(n: Network, id: string, name: string, ip: string, sw: string, port: string) {
  n.addDevice({ id, name, kind: 'pc', ifaces: ['e0'] })
  const f = n.get(id)!.iface('e0')!
  f.ip = ip
  f.mask = '255.255.255.0'
  n.connect(id, 'e0', sw, port)
}

const access = (d: Device, port: string, vlan: number) => {
  const sp = d.iface(port)!.switchport!
  sp.mode = 'access'
  sp.accessVlan = vlan
  if (!d.vlans.has(vlan)) d.vlans.set(vlan, `VLAN${vlan}`)
}

/** One switch, four hosts, everything still in the default VLAN. */
function oneSwitch() {
  const n = new Network()
  n.addDevice({
    id: 'sw1',
    name: 'SW1',
    kind: 'switch',
    ifaces: ['Fa0/1', 'Fa0/2', 'Fa0/3', 'Fa0/4'],
  })
  host(n, 'pc1', 'PC1', '192.168.1.11', 'sw1', 'Fa0/1')
  host(n, 'pc2', 'PC2', '192.168.1.12', 'sw1', 'Fa0/2')
  host(n, 'pc3', 'PC3', '192.168.1.13', 'sw1', 'Fa0/3')
  host(n, 'pc4', 'PC4', '192.168.1.14', 'sw1', 'Fa0/4')
  return n
}

const ONE_SWITCH_LAYOUT = [
  { id: 'pc1', x: 140, y: 85, type: 'pc' as const, accent: 'var(--nq-beginner)' },
  { id: 'pc2', x: 140, y: 300, type: 'pc' as const, accent: 'var(--nq-beginner)' },
  { id: 'sw1', x: 430, y: 192, type: 'switch' as const },
  { id: 'pc3', x: 720, y: 85, type: 'pc' as const, accent: 'var(--nq-ccnp)' },
  { id: 'pc4', x: 720, y: 300, type: 'pc' as const, accent: 'var(--nq-ccnp)' },
]

/* ───────── n2l2 · VLANs on one switch ───────── */

const portVlan = (n: Network, port: string) => n.get('sw1')?.iface(port)?.switchport?.accessVlan

export const n2l2Config: ConfigureSpec = {
  build: oneSwitch,
  layout: ONE_SWITCH_LAYOUT,
  terminals: ['sw1', 'pc1'],
  viewBox: { w: 860, h: 390 },
  tasks: [
    {
      id: 'vlan10',
      instruction: {
        gu: 'VLAN 10 બનાવો અને એનું નામ Sales રાખો',
        hi: 'VLAN 10 बनाओ और उसका नाम Sales रखो',
        en: 'Create VLAN 10 and name it Sales',
      },
      why: {
        gu: 'અત્યારે ચારેય કમ્પ્યુટર એક જ જૂથમાં છે — કોઈ કોઈને જોઈ શકે છે. પહેલાં જૂથ બનાવીએ.',
        hi: 'अभी चारों कंप्यूटर एक ही समूह में हैं — हर कोई हर किसी को देख सकता है। पहले समूह बनाएं।',
        en: 'Right now all four computers are in one group and everybody can see everybody. First we create the groups.',
      },
      hints: [
        { gu: 'Global config માં VLAN બનાવાય છે, interface માં નહીં.', hi: 'Global config में VLAN बनाया जाता है, interface में नहीं।', en: 'VLANs are created in global config, not under an interface.' },
        { gu: 'conf t → vlan <id> → name <નામ>', hi: 'conf t → vlan <id> → name <नाम>', en: 'conf t → vlan <id> → name <name>' },
        { gu: 'enable\nconf t\nvlan 10\nname Sales', hi: 'enable\nconf t\nvlan 10\nname Sales', en: 'enable\nconf t\nvlan 10\nname Sales' },
      ],
      check: (n) => n.get('sw1')?.vlans.get(10) === 'Sales',
      done: { gu: 'VLAN 10 (Sales) બની ગયું', hi: 'VLAN 10 (Sales) बन गया', en: 'VLAN 10 (Sales) exists' },
    },
    {
      id: 'vlan20',
      instruction: {
        gu: 'VLAN 20 બનાવો અને એનું નામ Accounts રાખો',
        hi: 'VLAN 20 बनाओ और उसका नाम Accounts रखो',
        en: 'Create VLAN 20 and name it Accounts',
      },
      hints: [
        { gu: 'એ જ બે કમાન્ડ, બીજા નંબર સાથે.', hi: 'वही दो कमांड, दूसरे नंबर के साथ।', en: 'The same two commands with a different number.' },
        { gu: 'exit કરીને ફરી vlan 20 લખો.', hi: 'exit करके फिर vlan 20 लिखो।', en: 'exit back out and type vlan 20.' },
        { gu: 'exit\nvlan 20\nname Accounts', hi: 'exit\nvlan 20\nname Accounts', en: 'exit\nvlan 20\nname Accounts' },
      ],
      check: (n) => n.get('sw1')?.vlans.get(20) === 'Accounts',
      done: { gu: 'VLAN 20 (Accounts) બની ગયું', hi: 'VLAN 20 (Accounts) बन गया', en: 'VLAN 20 (Accounts) exists' },
    },
    {
      id: 'ports10',
      instruction: {
        gu: 'Fa0/1 અને Fa0/2 ને VLAN 10 માં મૂકો',
        hi: 'Fa0/1 और Fa0/2 को VLAN 10 में डालो',
        en: 'Put Fa0/1 and Fa0/2 into VLAN 10',
      },
      why: {
        gu: 'VLAN બનાવવું પૂરતું નથી — કયો પોર્ટ કયા જૂથનો છે એ કહેવું પડે.',
        hi: 'VLAN बनाना काफी नहीं — कौन सा port किस समूह का है, वह बताना पड़ता है।',
        en: 'Creating a VLAN is not enough — you have to say which port belongs to which group.',
      },
      hints: [
        { gu: 'દરેક interface પર બે લાઈન જોઈશે: mode અને vlan.', hi: 'हर interface पर दो लाइनें चाहिए: mode और vlan।', en: 'Each interface needs two lines: the mode and the VLAN.' },
        { gu: 'interface Fa0/1 → switchport mode access → switchport access vlan 10', hi: 'interface Fa0/1 → switchport mode access → switchport access vlan 10', en: 'interface Fa0/1 → switchport mode access → switchport access vlan 10' },
        {
          gu: 'exit\ninterface Fa0/1\nswitchport mode access\nswitchport access vlan 10\ninterface Fa0/2\nswitchport mode access\nswitchport access vlan 10',
          hi: 'exit\ninterface Fa0/1\nswitchport mode access\nswitchport access vlan 10\ninterface Fa0/2\nswitchport mode access\nswitchport access vlan 10',
          en: 'exit\ninterface Fa0/1\nswitchport mode access\nswitchport access vlan 10\ninterface Fa0/2\nswitchport mode access\nswitchport access vlan 10',
        },
      ],
      check: (n) => portVlan(n, 'Fa0/1') === 10 && portVlan(n, 'Fa0/2') === 10,
      done: { gu: 'PC1 અને PC2 હવે Sales માં છે', hi: 'PC1 और PC2 अब Sales में हैं', en: 'PC1 and PC2 are in Sales' },
    },
    {
      id: 'ports20',
      instruction: {
        gu: 'Fa0/3 અને Fa0/4 ને VLAN 20 માં મૂકો',
        hi: 'Fa0/3 और Fa0/4 को VLAN 20 में डालो',
        en: 'Put Fa0/3 and Fa0/4 into VLAN 20',
      },
      hints: [
        { gu: 'એ જ ત્રણ લાઈન, બીજા બે પોર્ટ પર.', hi: 'वही तीन लाइनें, दूसरे दो ports पर।', en: 'The same three lines on the other two ports.' },
        { gu: 'interface Fa0/3 → … vlan 20', hi: 'interface Fa0/3 → … vlan 20', en: 'interface Fa0/3 → … vlan 20' },
        {
          gu: 'interface Fa0/3\nswitchport mode access\nswitchport access vlan 20\ninterface Fa0/4\nswitchport mode access\nswitchport access vlan 20',
          hi: 'interface Fa0/3\nswitchport mode access\nswitchport access vlan 20\ninterface Fa0/4\nswitchport mode access\nswitchport access vlan 20',
          en: 'interface Fa0/3\nswitchport mode access\nswitchport access vlan 20\ninterface Fa0/4\nswitchport mode access\nswitchport access vlan 20',
        },
      ],
      check: (n) => portVlan(n, 'Fa0/3') === 20 && portVlan(n, 'Fa0/4') === 20,
      done: { gu: 'PC3 અને PC4 હવે Accounts માં છે', hi: 'PC3 और PC4 अब Accounts में हैं', en: 'PC3 and PC4 are in Accounts' },
    },
    {
      id: 'verify',
      instruction: {
        gu: 'PC1 ટેબ પરથી ચકાસો: PC2 (192.168.1.12) ને ping ચાલવી જોઈએ, PC3 (192.168.1.13) ને નહીં',
        hi: 'PC1 टैब से जांचो: PC2 (192.168.1.12) को ping चलनी चाहिए, PC3 (192.168.1.13) को नहीं',
        en: 'From the PC1 tab check that PC2 (192.168.1.12) answers and PC3 (192.168.1.13) does not',
      },
      why: {
        gu: 'ચારેય કમ્પ્યુટર એક જ switch પર, એક જ 192.168.1.x network માં છે. છતાં અડધા હવે પહોંચતા નથી — કારણ કે VLAN એમને અલગ કરી નાખ્યા છે.',
        hi: 'चारों कंप्यूटर एक ही switch पर, एक ही 192.168.1.x network में हैं। फिर भी आधे अब नहीं पहुंचते — क्योंकि VLAN ने उन्हें अलग कर दिया है।',
        en: 'All four sit on one switch in one 192.168.1.x network. Yet half of them are now unreachable, purely because the VLAN separated them.',
      },
      hints: [
        { gu: 'ઉપરના PC1 ટેબ પર ક્લિક કરો.', hi: 'ऊपर PC1 टैब पर क्लिक करो।', en: 'Click the PC1 tab above.' },
        { gu: 'enable → ping 192.168.1.12 → ping 192.168.1.13', hi: 'enable → ping 192.168.1.12 → ping 192.168.1.13', en: 'enable → ping 192.168.1.12 → ping 192.168.1.13' },
        { gu: 'enable\nping 192.168.1.12\nping 192.168.1.13', hi: 'enable\nping 192.168.1.12\nping 192.168.1.13', en: 'enable\nping 192.168.1.12\nping 192.168.1.13' },
      ],
      check: (n) => n.ping('pc1', '192.168.1.12').ok && !n.ping('pc1', '192.168.1.13').ok,
      done: { gu: 'બે જૂથ ખરેખર અલગ પડી ગયાં', hi: 'दो समूह सचमुच अलग हो गए', en: 'The two groups really are separated' },
    },
  ],
  success: {
    gu: 'એક જ switch, એક જ વાયરિંગ — છતાં હવે બે સાવ અલગ નેટવર્ક. આ જ VLAN છે. switch પર "show vlan brief" લખીને આખું ચિત્ર જુઓ, અને "show mac address-table" માં જુઓ કે દરેક MAC કયા VLAN સામે શીખાયું છે.',
    hi: 'एक ही switch, वही wiring — फिर भी अब दो बिल्कुल अलग networks। यही VLAN है। Switch पर "show vlan brief" लिखकर पूरी तस्वीर देखो, और "show mac address-table" में देखो कि हर MAC किस VLAN के सामने सीखा गया।',
    en: 'One switch, the same cabling — and now two completely separate networks. That is a VLAN. Type "show vlan brief" on the switch to see the whole picture, and "show mac address-table" to see each MAC learned against its own VLAN.',
  },
}

/* ───────── n2l2 · break it ───────── */

function vlanSplit() {
  const n = oneSwitch()
  const sw = n.get('sw1')!
  sw.vlans.set(10, 'Sales')
  sw.vlans.set(20, 'Accounts')
  access(sw, 'Fa0/1', 10)
  access(sw, 'Fa0/2', 10)
  access(sw, 'Fa0/3', 20)
  access(sw, 'Fa0/4', 20)
  return n
}

export const n2l2Break: BreakSpec = {
  build: vlanSplit,
  layout: ONE_SWITCH_LAYOUT,
  viewBox: { w: 860, h: 390 },
  intro: {
    gu: 'VLAN બરાબર ગોઠવાયેલાં છે: PC1+PC2 એક જૂથમાં, PC3+PC4 બીજામાં. હવે એવી ભૂલો કરો જે ખરેખર ઓફિસોમાં થાય છે — અને જુઓ કે એ કેટલી શાંતિથી સુરક્ષા તોડી નાખે છે.',
    hi: 'VLAN सही ढंग से लगे हैं: PC1+PC2 एक समूह में, PC3+PC4 दूसरे में। अब वे गलतियां करो जो सच में offices में होती हैं — और देखो कि कितनी चुपके से वे सुरक्षा तोड़ देती हैं।',
    en: 'The VLANs are set up properly: PC1+PC2 in one group, PC3+PC4 in the other. Now make the mistakes that really happen in offices — and see how quietly they undo the separation.',
  },
  actions: [
    {
      id: 'wrong-vlan',
      label: { gu: 'Fa0/3 ને ભૂલથી VLAN 10 માં મૂકો', hi: 'Fa0/3 को गलती से VLAN 10 में डाल दो', en: 'Move Fa0/3 into VLAN 10 by mistake' },
      explain: {
        gu: 'SW1 પર: interface Fa0/3 → switchport access vlan 10',
        hi: 'SW1 पर: interface Fa0/3 → switchport access vlan 10',
        en: 'On SW1: interface Fa0/3 → switchport access vlan 10',
      },
      expect: {
        gu: 'આ ભૂલ કોઈ error નથી આપતી — કંઈ "તૂટતું" નથી. પણ હવે Accounts નો PC3 સીધો Sales ના નેટવર્કમાં બેઠો છે. ping ચકાસો: જે પહોંચવું ન જોઈએ એ પહોંચે છે.',
        hi: 'यह गलती कोई error नहीं देती — कुछ "टूटता" नहीं। पर अब Accounts का PC3 सीधे Sales के network में बैठा है। ping जांचो: जो पहुंचना नहीं चाहिए वह पहुंच रहा है।',
        en: 'This mistake throws no error — nothing appears to break. But PC3 from Accounts now sits inside the Sales network. Run the ping: something that should not be reachable now is.',
      },
      apply: (n) => {
        access(n.get('sw1')!, 'Fa0/3', 10)
        n.rev++
      },
      revert: (n) => {
        access(n.get('sw1')!, 'Fa0/3', 20)
        n.rev++
      },
    },
    {
      id: 'orphan-vlan',
      label: { gu: 'Fa0/1 ને ખાલી VLAN 99 માં મૂકો', hi: 'Fa0/1 को खाली VLAN 99 में डालो', en: 'Put Fa0/1 into empty VLAN 99' },
      explain: {
        gu: 'એક એવા VLAN માં જેમાં બીજું કોઈ નથી.',
        hi: 'एक ऐसे VLAN में जिसमें और कोई नहीं है।',
        en: 'Into a VLAN with nobody else in it.',
      },
      expect: {
        gu: 'PC1 નું સરનામું, cable, switch — બધું બરાબર છે, છતાં એ કોઈ સુધી પહોંચતો નથી. "ખોટો VLAN" એ ફિલ્ડની સૌથી સામાન્ય ફરિયાદ છે.',
        hi: 'PC1 का पता, cable, switch — सब ठीक है, फिर भी वह किसी तक नहीं पहुंचता। "गलत VLAN" field की सबसे आम शिकायत है।',
        en: "PC1's address, cable and switch are all fine, yet it reaches nobody. Wrong VLAN is the most common complaint in the field.",
      },
      apply: (n) => {
        access(n.get('sw1')!, 'Fa0/1', 99)
        n.rev++
      },
      revert: (n) => {
        access(n.get('sw1')!, 'Fa0/1', 10)
        n.rev++
      },
    },
    {
      id: 'shut-port',
      label: { gu: 'Fa0/2 બંધ કરો', hi: 'Fa0/2 बंद करो', en: 'Shut down Fa0/2' },
      explain: { gu: 'PC2 નો પોર્ટ બંધ.', hi: 'PC2 का port बंद।', en: "Close PC2's port." },
      expect: {
        gu: 'લિંક લાલ. Switch પર એ MAC નું entry પણ થોડા વખતમાં ટેબલમાંથી નીકળી જાય.',
        hi: 'Link लाल। Switch पर उस MAC की entry भी थोड़ी देर में table से निकल जाएगी।',
        en: 'The link goes red, and in time that MAC also ages out of the table.',
      },
      apply: (n) => {
        n.get('sw1')!.iface('Fa0/2')!.shutdown = true
        n.rev++
      },
      revert: (n) => {
        n.get('sw1')!.iface('Fa0/2')!.shutdown = false
        n.rev++
      },
    },
  ],
  startsFailing: ['cross'],
  probes: [
    {
      id: 'same',
      from: 'pc1',
      to: 'pc2',
      destIp: '192.168.1.12',
      label: { gu: 'PC1 → PC2 (એક જ VLAN)', hi: 'PC1 → PC2 (एक ही VLAN)', en: 'PC1 → PC2 (same VLAN)' },
    },
    {
      id: 'cross',
      from: 'pc1',
      to: 'pc3',
      destIp: '192.168.1.13',
      label: { gu: 'PC1 → PC3 (બીજું VLAN)', hi: 'PC1 → PC3 (दूसरा VLAN)', en: 'PC1 → PC3 (other VLAN)' },
    },
  ],
}

/* ───────── n2l3 · trunking between two switches ───────── */

function twoSwitches() {
  const n = new Network()
  for (const [id, name] of [
    ['sw1', 'SW1'],
    ['sw2', 'SW2'],
  ]) {
    n.addDevice({ id, name, kind: 'switch', ifaces: ['Fa0/1', 'Fa0/2', 'Gi0/1'] })
  }
  n.connect('sw1', 'Gi0/1', 'sw2', 'Gi0/1')

  host(n, 'pc1', 'PC1', '192.168.1.11', 'sw1', 'Fa0/1')
  host(n, 'pc3', 'PC3', '192.168.1.13', 'sw1', 'Fa0/2')
  host(n, 'pc2', 'PC2', '192.168.1.12', 'sw2', 'Fa0/1')
  host(n, 'pc4', 'PC4', '192.168.1.14', 'sw2', 'Fa0/2')

  for (const sw of ['sw1', 'sw2']) {
    const d = n.get(sw)!
    d.vlans.set(10, 'Sales')
    d.vlans.set(20, 'Accounts')
    access(d, 'Fa0/1', 10)
    access(d, 'Fa0/2', 20)
  }
  return n
}

const trunkOn = (n: Network, sw: string) => n.get(sw)?.iface('Gi0/1')?.switchport?.mode === 'trunk'
const allowed = (n: Network, sw: string) => n.get(sw)?.iface('Gi0/1')?.switchport?.allowedVlans

export const n2l3Config: ConfigureSpec = {
  build: twoSwitches,
  layout: [
    { id: 'pc1', x: 105, y: 265, type: 'pc', accent: 'var(--nq-beginner)' },
    { id: 'sw1', x: 300, y: 100, type: 'switch' },
    { id: 'pc3', x: 360, y: 285, type: 'pc', accent: 'var(--nq-ccnp)' },
    { id: 'pc4', x: 560, y: 285, type: 'pc', accent: 'var(--nq-ccnp)' },
    { id: 'sw2', x: 620, y: 100, type: 'switch' },
    { id: 'pc2', x: 800, y: 265, type: 'pc', accent: 'var(--nq-beginner)' },
  ],
  terminals: ['sw1', 'sw2', 'pc1'],
  viewBox: { w: 900, h: 380 },
  tasks: [
    {
      id: 'trunk-sw1',
      instruction: {
        gu: 'SW1 નું Gi0/1 (બે switch વચ્ચેની લિંક) trunk બનાવો',
        hi: 'SW1 के Gi0/1 (दो switch के बीच की link) को trunk बनाओ',
        en: 'Make SW1 Gi0/1 (the link between the switches) a trunk',
      },
      why: {
        gu: 'VLAN 10 અને 20 બંને switch પર છે, પણ વચ્ચેની લિંક અત્યારે access port છે — એટલે એ એક જ VLAN વહન કરી શકે. Trunk એ લિંક છે જે ઘણા VLAN એકસાથે લઈ જાય, દરેક frame પર tag લગાવીને.',
        hi: 'VLAN 10 और 20 दोनों switch पर हैं, पर बीच की link अभी access port है — इसलिए वह एक ही VLAN ले जा सकती है। Trunk वह link है जो कई VLAN एक साथ ले जाती है, हर frame पर tag लगाकर।',
        en: 'VLANs 10 and 20 exist on both switches, but the link between them is still an access port, so it can carry only one VLAN. A trunk is a link that carries many VLANs at once by tagging each frame.',
      },
      hints: [
        { gu: 'Trunk એ interface નું setting છે.', hi: 'Trunk interface का setting है।', en: 'Trunk is a setting on the interface.' },
        { gu: 'interface Gi0/1 → switchport mode trunk', hi: 'interface Gi0/1 → switchport mode trunk', en: 'interface Gi0/1 → switchport mode trunk' },
        { gu: 'enable\nconf t\ninterface Gi0/1\nswitchport mode trunk', hi: 'enable\nconf t\ninterface Gi0/1\nswitchport mode trunk', en: 'enable\nconf t\ninterface Gi0/1\nswitchport mode trunk' },
      ],
      check: (n) => trunkOn(n, 'sw1'),
      done: { gu: 'SW1 નું uplink trunk છે', hi: 'SW1 का uplink trunk है', en: 'The SW1 uplink is a trunk' },
    },
    {
      id: 'trunk-sw2',
      instruction: { gu: 'SW2 પર પણ Gi0/1 ને trunk બનાવો', hi: 'SW2 पर भी Gi0/1 को trunk बनाओ', en: 'Make Gi0/1 a trunk on SW2 as well' },
      why: {
        gu: 'Trunk બંને છેડે જોઈએ. એક બાજુ trunk અને બીજી બાજુ access હોય તો tag સમજાય નહીં.',
        hi: 'Trunk दोनों छोर पर चाहिए। एक तरफ trunk और दूसरी तरफ access हो तो tag समझ में नहीं आते।',
        en: 'A trunk is needed at both ends. Trunk on one side and access on the other means the tags are not understood.',
      },
      hints: [
        { gu: 'ઉપરના SW2 ટેબ પર ક્લિક કરો.', hi: 'ऊपर SW2 टैब पर क्लिक करो।', en: 'Click the SW2 tab above.' },
        { gu: 'એ જ ત્રણ લાઈન.', hi: 'वही तीन लाइनें।', en: 'The same three lines.' },
        { gu: 'enable\nconf t\ninterface Gi0/1\nswitchport mode trunk', hi: 'enable\nconf t\ninterface Gi0/1\nswitchport mode trunk', en: 'enable\nconf t\ninterface Gi0/1\nswitchport mode trunk' },
      ],
      check: (n) => trunkOn(n, 'sw2'),
      done: { gu: 'બંને છેડે trunk છે', hi: 'दोनों छोर trunk हैं', en: 'Both ends are trunks' },
    },
    {
      id: 'allowed-sw2',
      instruction: {
        gu: 'SW2 ના trunk પર ફક્ત VLAN 10 અને 20 ને જ પરવાનગી આપો',
        hi: 'SW2 के trunk पर सिर्फ VLAN 10 और 20 को ही अनुमति दो',
        en: 'Allow only VLANs 10 and 20 across the SW2 trunk',
      },
      why: {
        gu: 'Default માં trunk બધાં 4094 VLAN વહન કરે છે. જે જોઈએ એટલાં જ રાખવાં એ સારી practice છે — અને exam માં પુછાય છે.',
        hi: 'Default में trunk सारे 4094 VLAN ले जाता है। जितने चाहिए उतने ही रखना अच्छी practice है — और exam में पूछा जाता है।',
        en: 'By default a trunk carries all 4094 VLANs. Allowing only the ones you need is good practice — and it is on the exam.',
      },
      hints: [
        { gu: 'Allowed list પણ એ જ interface પર લખાય છે.', hi: 'Allowed list भी उसी interface पर लिखी जाती है।', en: 'The allowed list goes on the same interface.' },
        { gu: 'switchport trunk allowed vlan 10,20', hi: 'switchport trunk allowed vlan 10,20', en: 'switchport trunk allowed vlan 10,20' },
        { gu: 'interface Gi0/1\nswitchport trunk allowed vlan 10,20', hi: 'interface Gi0/1\nswitchport trunk allowed vlan 10,20', en: 'interface Gi0/1\nswitchport trunk allowed vlan 10,20' },
      ],
      check: (n) => {
        const a = allowed(n, 'sw2')
        return !!a && a.includes(10) && a.includes(20) && a.length === 2
      },
      done: { gu: 'SW2 નું trunk ફક્ત 10 અને 20 લઈ જાય છે', hi: 'SW2 का trunk सिर्फ 10 और 20 ले जाता है', en: 'The SW2 trunk carries only 10 and 20' },
    },
    {
      id: 'verify',
      instruction: {
        gu: 'PC1 પરથી ચકાસો: PC2 (192.168.1.12) પહોંચે, PC4 (192.168.1.14) નહીં',
        hi: 'PC1 से जांचो: PC2 (192.168.1.12) पहुंचे, PC4 (192.168.1.14) नहीं',
        en: 'From PC1 check that PC2 (192.168.1.12) answers but PC4 (192.168.1.14) does not',
      },
      why: {
        gu: 'PC1 અને PC2 જુદા switch પર છે છતાં એક જ VLAN માં — એટલે trunk એમને જોડે છે. PC4 બીજા VLAN માં છે, એટલે એ જ trunk પરથી જતું હોવા છતાં અલગ જ રહે છે.',
        hi: 'PC1 और PC2 अलग switch पर हैं फिर भी एक ही VLAN में — इसलिए trunk उन्हें जोड़ता है। PC4 दूसरे VLAN में है, इसलिए उसी trunk से गुजरने के बावजूद वह अलग ही रहता है।',
        en: 'PC1 and PC2 are on different switches but in the same VLAN, so the trunk joins them. PC4 is in the other VLAN, so even though it crosses the same trunk it stays separate.',
      },
      hints: [
        { gu: 'PC1 ટેબ પર જાઓ.', hi: 'PC1 टैब पर जाओ।', en: 'Go to the PC1 tab.' },
        { gu: 'enable → ping 192.168.1.12 → ping 192.168.1.14', hi: 'enable → ping 192.168.1.12 → ping 192.168.1.14', en: 'enable → ping 192.168.1.12 → ping 192.168.1.14' },
        { gu: 'enable\nping 192.168.1.12\nping 192.168.1.14', hi: 'enable\nping 192.168.1.12\nping 192.168.1.14', en: 'enable\nping 192.168.1.12\nping 192.168.1.14' },
      ],
      check: (n) => n.ping('pc1', '192.168.1.12').ok && !n.ping('pc1', '192.168.1.14').ok,
      done: { gu: 'VLAN switch ઓળંગી ગયું, અલગ રહીને', hi: 'VLAN switch पार कर गया, अलग रहकर', en: 'The VLAN crossed the switch, still separated' },
    },
  ],
  success: {
    gu: 'એક જ વાયર હવે બે VLAN વહન કરે છે, અને છતાં બંને અલગ રહે છે — કારણ કે દરેક frame પર VLAN નું tag લાગે છે. કોઈ પણ switch પર "show interfaces trunk" લખીને જુઓ. હવે તોડીને જુઓ: SW1 ના trunk પર "switchport trunk allowed vlan 10" લખો — VLAN 20 તરત કપાઈ જશે.',
    hi: 'एक ही तार अब दो VLAN ले जा रहा है, और फिर भी दोनों अलग रहते हैं — क्योंकि हर frame पर VLAN का tag लगता है। किसी भी switch पर "show interfaces trunk" लिखकर देखो। अब तोड़कर देखो: SW1 के trunk पर "switchport trunk allowed vlan 10" लिखो — VLAN 20 तुरंत कट जाएगा।',
    en: 'One wire now carries two VLANs while keeping them apart, because every frame gets a VLAN tag. Type "show interfaces trunk" on either switch to see it. Now break it: on the SW1 trunk type "switchport trunk allowed vlan 10" and VLAN 20 is cut off instantly.',
  },
}

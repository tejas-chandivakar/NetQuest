/**
 * Device Encyclopedia catalog — Phase 1.
 *
 * English-only content for now. Translations come later.
 * Front/back panel coordinates are in a 400x140 viewBox for rack units,
 * 280x200 for home/desktop shapes, and 320x120 for cables/cards.
 */

export type DeviceFamily =
  | 'cable'
  | 'wan-edge'
  | 'switching'
  | 'routing'
  | 'security'
  | 'wireless-services'

export interface DevicePort {
  id: string
  x: number
  y: number
  w?: number
  h?: number
  type: 'rj45' | 'fiber' | 'console' | 'usb' | 'power' | 'sfp' | 'rj11' | 'coax' | 'antenna' | 'gpon' | 'aux'
  label: string
  speed?: string
  purpose: string
  tip?: string
}

export interface DeviceLed {
  id: string
  x: number
  y: number
  label: string
  meanings: string[]
}

export interface DeviceFace {
  width: number
  height: number
  style: 'rack-1u' | 'rack-home' | 'desktop' | 'cable' | 'card' | 'ont' | 'ap-ceiling'
  accent?: string
  ports: DevicePort[]
  leds: DeviceLed[]
  label?: string
}

export interface DeviceCheck {
  q: string
  options: string[]
  answer: number
  explain: string
}

export interface DeviceInfo {
  id: string
  name: string
  tagline: string
  family: DeviceFamily
  layer: string

  identity: {
    what: string
    where: string[]
    standards: string[]
  }

  front: DeviceFace
  back?: DeviceFace

  decision: {
    title: string
    steps: Array<{ when: string; does: string }>
  }

  examples: Array<{ scenario: string; detail: string }>
  problems: Array<{ symptom: string; cause: string; fix: string }>
  checks: DeviceCheck[]
}

export const FAMILIES: Array<{ id: DeviceFamily; name: string; blurb: string; accent: string }> = [
  { id: 'cable', name: 'Cables & Physical', blurb: 'The copper and glass that carry the signal.', accent: 'var(--nq-warn)' },
  { id: 'wan-edge', name: 'WAN Edge', blurb: 'Where your network meets the Internet.', accent: 'var(--nq-ccnp)' },
  { id: 'switching', name: 'Switching', blurb: 'Layer 2 — moves frames inside a network.', accent: 'var(--nq-ccna)' },
  { id: 'routing', name: 'Routing', blurb: 'Layer 3 — moves packets between networks.', accent: 'var(--nq-ok)' },
  { id: 'security', name: 'Security', blurb: 'Decides what gets in and what gets out.', accent: 'var(--nq-err)' },
  { id: 'wireless-services', name: 'Wireless & Services', blurb: 'Wi-Fi and everything that serves users.', accent: 'var(--nq-beginner)' },
]

/* ═══════════════════════════════ UTP CABLE ═══════════════════════════════ */
const utpCable: DeviceInfo = {
  id: 'utp-cable',
  name: 'UTP Cable (Cat6)',
  tagline: 'The everyday blue wire on every desk.',
  family: 'cable',
  layer: 'Layer 1',
  identity: {
    what: 'Four twisted pairs of copper wire in a plastic sheath. Cat6 is the current office standard — 1 Gbps at 100 m, 10 Gbps up to 55 m.',
    where: ['Desk to wall jack', 'Wall jack to patch panel', 'Switch to access point', 'Short data-centre runs'],
    standards: ['IEEE 802.3 (Ethernet)', 'TIA/EIA-568-B (pin-out)', 'Cat5e / Cat6 / Cat6a / Cat7'],
  },
  front: {
    width: 320,
    height: 120,
    style: 'cable',
    accent: 'var(--nq-warn)',
    ports: [
      { id: 'a', x: 30, y: 60, w: 36, h: 24, type: 'rj45', label: 'RJ45 plug A', purpose: 'Plugs into a switch port, wall jack or NIC.', tip: 'Watch the tab — break it and the cable wiggles loose.' },
      { id: 'b', x: 254, y: 60, w: 36, h: 24, type: 'rj45', label: 'RJ45 plug B', purpose: 'Other end — identical to plug A on a straight-through cable.', tip: 'If both plugs show T568A on one end and T568B on the other, it is a crossover — most switches no longer need it.' },
    ],
    leds: [],
    label: '8 wires · 4 twisted pairs',
  },
  decision: {
    title: 'What happens inside the cable',
    steps: [
      { when: 'NIC sends a bit', does: 'Turns the voltage on a pair of wires up or down to mean 1 or 0.' },
      { when: 'Outside noise hits', does: 'Because the two wires in a pair are twisted, the noise hits both equally and cancels out at the far end.' },
      { when: 'Cable is over 100 m', does: 'The signal is too weak to read reliably. Use fibre or a switch in the middle.' },
    ],
  },
  examples: [
    { scenario: 'Under your desk', detail: 'Cat6 from the wall jack to your laptop dock.' },
    { scenario: 'Above the ceiling', detail: 'Cat6a runs from the IDF closet to each Wi-Fi access point.' },
    { scenario: 'Small business', detail: 'One Cat6 from the router to the switch — everything else hangs off the switch.' },
  ],
  problems: [
    { symptom: 'Link light never comes on', cause: 'Cable is cut inside, or a plug has a broken tab.', fix: 'Swap the cable. Use a cable tester if it is buried in a wall.' },
    { symptom: 'Link shows 100 Mbps instead of 1 Gbps', cause: 'Cable has two broken wires (1 Gbps needs all 8; 100 Mbps only needs 4).', fix: 'Retest with a cable tester, or replace.' },
    { symptom: 'Intermittent drops, CRC errors rising', cause: 'Cable run is over 100 m, or it runs next to fluorescent lights / power cables.', fix: 'Shorten the run, or switch to Cat6 STP (shielded) or fibre.' },
  ],
  checks: [
    {
      q: 'You have a 130 m run between two switches. UTP Cat6, or fibre?',
      options: ['UTP Cat6 — it will work, just a bit slower', 'Fibre — UTP maxes at 100 m', 'Either works the same'],
      answer: 1,
      explain: 'Ethernet over copper is specified to 100 m. Past that the signal degrades so far that the receiver cannot read it. Fibre regularly runs hundreds of metres to kilometres.',
    },
    {
      q: 'Why are the wires in UTP twisted in pairs?',
      options: ['To make the cable flexible', 'To cancel out electromagnetic interference', 'To identify which wire is which'],
      answer: 1,
      explain: 'Twisting puts the two wires of a pair through the same noise. The receiver reads the difference between them, so noise that hits both equally cancels out.',
    },
  ],
}

/* ═══════════════════════════════ FIBER CABLE ═══════════════════════════════ */
const fiberCable: DeviceInfo = {
  id: 'fiber-cable',
  name: 'Fibre Optic Cable',
  tagline: 'Glass strands carrying light.',
  family: 'cable',
  layer: 'Layer 1',
  identity: {
    what: 'A hair-thin glass core wrapped in cladding and a protective jacket. Light bounces down the core. Single-mode for long distance, multi-mode for inside a building.',
    where: ['Between buildings', 'Data-centre spine', 'ISP to your ONT', 'Anywhere over 100 m or needing immunity to electrical noise'],
    standards: ['IEEE 802.3 (10GBASE-SR, LR, ER)', 'OM1/OM2/OM3/OM4 (multi-mode)', 'OS1/OS2 (single-mode)'],
  },
  front: {
    width: 320,
    height: 120,
    style: 'cable',
    accent: 'var(--nq-ccnp)',
    ports: [
      { id: 'a', x: 30, y: 60, w: 32, h: 26, type: 'fiber', label: 'LC connector A', purpose: 'Snaps into an SFP module in a switch or router.', tip: 'Never look into a live fibre end — the light is invisible but can damage your eyes.' },
      { id: 'b', x: 258, y: 60, w: 32, h: 26, type: 'fiber', label: 'LC connector B', purpose: 'Other end — one strand transmits, one receives.' },
    ],
    leds: [],
    label: 'Glass core · 9µm (SM) or 50µm (MM)',
  },
  decision: {
    title: 'How light carries data',
    steps: [
      { when: 'Switch wants to send a 1', does: 'Flashes a laser (or LED for short-range) down the glass.' },
      { when: 'Light hits the cladding edge', does: 'Reflects back into the core — total internal reflection. Keeps the beam inside.' },
      { when: 'Light reaches the far end', does: 'A photodiode catches the flash and recreates the bit.' },
    ],
  },
  examples: [
    { scenario: 'Jio or Airtel to your home', detail: 'A single-mode fibre ends at an ONT on your wall.' },
    { scenario: 'Between switches in a rack', detail: 'OM4 multi-mode at 10 Gbps — orange-jacketed cables are OM1/OM2, aqua are OM3/OM4.' },
    { scenario: 'Submarine cables', detail: 'Single-mode fibre crossing the ocean, amplified every ~80 km.' },
  ],
  problems: [
    { symptom: 'Link up but with CRC errors', cause: 'Dirty connector — a speck of dust blocks the light.', fix: 'Clean both ends with a fibre-optic cleaner (lint-free wipe + isopropyl).' },
    { symptom: 'Link never comes up', cause: 'TX and RX swapped — both ends plugged transmit-to-transmit.', fix: 'Swap one end. Some duplex connectors have a clip you flip to reverse polarity.' },
    { symptom: 'Cable snapped inside the wall', cause: 'Glass does not bend much — a kink permanently breaks it.', fix: 'Respect the minimum bend radius (usually 30 mm for a patch cord).' },
  ],
  checks: [
    {
      q: 'Which fibre type would you use for a 40 km run between two city offices?',
      options: ['Multi-mode OM4', 'Single-mode OS2', 'Cat6a copper'],
      answer: 1,
      explain: 'Multi-mode is designed for short runs inside a building (~400 m at 10 Gbps). Single-mode uses a laser and a tiny 9µm core, and runs tens of kilometres without amplification.',
    },
  ],
}

/* ═══════════════════════════════ NIC ═══════════════════════════════ */
const nic: DeviceInfo = {
  id: 'nic',
  name: 'Network Interface Card (NIC)',
  tagline: 'Every computer has one — that is how it speaks Ethernet.',
  family: 'cable',
  layer: 'Layer 1/2',
  identity: {
    what: 'A chip (plus a socket) that turns bits your operating system wants to send into voltages on a wire, and the other way around. Every NIC has a 48-bit MAC address burned in at the factory.',
    where: ['Soldered onto every laptop and desktop motherboard', 'PCIe card in servers', 'USB dongle for devices that do not have one'],
    standards: ['IEEE 802.3 (wired)', 'IEEE 802.11 (Wi-Fi NIC)', 'IEEE 802.1X (port authentication)'],
  },
  front: {
    width: 320,
    height: 140,
    style: 'card',
    accent: 'var(--nq-ccna)',
    ports: [
      { id: 'rj45', x: 30, y: 54, w: 42, h: 28, type: 'rj45', label: 'RJ45 jack', speed: '10/100/1000 Mbps', purpose: 'Plug in a Cat6 cable. Auto-negotiates speed and duplex with whatever is on the other end.' },
    ],
    leds: [
      { id: 'link', x: 40, y: 94, label: 'Link', meanings: ['Solid green = link up at gigabit', 'Amber = link up at 10/100 Mbps', 'Off = no cable or bad cable'] },
      { id: 'act', x: 62, y: 94, label: 'Activity', meanings: ['Blinking = frames being sent or received', 'Off (with link) = connected but idle'] },
    ],
    label: 'MAC: 00:1A:2B:3C:4D:5E  (burned in)',
  },
  decision: {
    title: 'Sending a frame',
    steps: [
      { when: 'OS hands down a packet', does: 'NIC wraps it in an Ethernet header — destination MAC, source MAC (its own), EtherType.' },
      { when: 'Wire is quiet', does: 'Starts sending. If another sender starts at the same moment (half-duplex only), detects the collision and backs off.' },
      { when: 'A frame arrives', does: 'Reads the destination MAC. If it matches its own (or is broadcast/multicast), hands it up to the OS. Otherwise drops it — unless promiscuous mode is on.' },
    ],
  },
  examples: [
    { scenario: 'Your laptop', detail: 'Intel or Realtek Ethernet NIC + Intel AX Wi-Fi NIC. Both have their own MAC.' },
    { scenario: 'A server', detail: '2 or 4 NIC ports bonded together for failover.' },
    { scenario: 'Wireshark capture', detail: 'Promiscuous mode lets the NIC hand the OS every frame it hears, not just its own.' },
  ],
  problems: [
    { symptom: 'OS says "Cable unplugged"', cause: 'Bad cable, loose plug, or dead switch port.', fix: 'Try another cable and port first; drivers are almost never the issue.' },
    { symptom: 'MAC conflict on the network', cause: 'Somebody cloned a MAC manually, or a virtual machine is bridging.', fix: '`arp -a` on each host to find the duplicate.' },
  ],
  checks: [
    {
      q: 'Where does a MAC address come from?',
      options: ['Assigned by DHCP when you boot', 'Burned into the NIC at manufacture', 'Chosen randomly each time you connect'],
      answer: 1,
      explain: 'The first 24 bits identify the manufacturer (OUI), the rest is a unique ID they assigned. Software can override it (spoofing), but the factory value is stored in ROM.',
    },
  ],
}

/* ═══════════════════════════════ HUB ═══════════════════════════════ */
const hub: DeviceInfo = {
  id: 'hub',
  name: 'Ethernet Hub',
  tagline: 'Obsolete, but it explains why switches exist.',
  family: 'switching',
  layer: 'Layer 1',
  identity: {
    what: 'A simple repeater. Any bit that comes in one port is shouted out every other port. No memory, no brain, no MAC table.',
    where: ['Museums and textbooks', 'The occasional legacy lab'],
    standards: ['IEEE 802.3 (original Ethernet)'],
  },
  front: {
    width: 400,
    height: 100,
    style: 'rack-1u',
    accent: 'var(--nq-warn)',
    ports: [
      { id: 'p1', x: 40, y: 50, w: 28, h: 22, type: 'rj45', label: 'Port 1', speed: '10 Mbps', purpose: 'Plug a PC in.' },
      { id: 'p2', x: 76, y: 50, w: 28, h: 22, type: 'rj45', label: 'Port 2', speed: '10 Mbps', purpose: 'Plug a PC in.' },
      { id: 'p3', x: 112, y: 50, w: 28, h: 22, type: 'rj45', label: 'Port 3', speed: '10 Mbps', purpose: 'Plug a PC in.' },
      { id: 'p4', x: 148, y: 50, w: 28, h: 22, type: 'rj45', label: 'Port 4', speed: '10 Mbps', purpose: 'Plug a PC in.' },
      { id: 'pwr', x: 350, y: 50, w: 24, h: 22, type: 'power', label: 'Power', purpose: 'Wall adapter in.' },
    ],
    leds: [
      { id: 'coll', x: 230, y: 30, label: 'Collision', meanings: ['Blinking often = network is busy and frames are colliding', 'Off = rare traffic'] },
    ],
    label: '4-port repeater · half-duplex',
  },
  decision: {
    title: 'A very short decision',
    steps: [
      { when: 'Any port receives anything', does: 'Amplify and repeat on every other port, regardless of what it is or who it is for.' },
      { when: 'Two ports send at the same moment', does: 'A collision happens on the wire. Both senders notice, back off, and try again.' },
    ],
  },
  examples: [
    { scenario: 'Old home setup (pre-2000)', detail: 'A 4-port hub between your modem and two desktops.' },
    { scenario: 'Network tap', detail: 'Hubs are still used to wiretap traffic — plug a laptop in and Wireshark sees everything.' },
  ],
  problems: [
    { symptom: 'Everything is very slow', cause: 'Collision rate is high because everyone shares one wire.', fix: 'Replace the hub with a switch. That is literally what switches were invented for.' },
  ],
  checks: [
    {
      q: 'Three PCs on a hub. PC1 sends a frame to PC2. Who hears it?',
      options: ['Only PC2', 'PC2 and PC3 both hear it', 'The hub chooses randomly'],
      answer: 1,
      explain: 'A hub repeats every bit on every port. PC3 gets the frame too — its NIC sees the destination MAC is not its own and drops it. That wasted bandwidth is the point of a switch.',
    },
  ],
}

/* ═══════════════════════════════ UNMANAGED SWITCH ═══════════════════════════════ */
const unmanagedSwitch: DeviceInfo = {
  id: 'unmanaged-switch',
  name: 'Unmanaged Switch',
  tagline: 'Plug cables in and it just works.',
  family: 'switching',
  layer: 'Layer 2',
  identity: {
    what: 'A switch that learns MAC addresses and forwards frames only where they need to go — but with no config interface. Useful when you need more ports and do not care about VLANs.',
    where: ['Under your desk to extend one wall jack', 'Small-office wiring closet', 'Home lab'],
    standards: ['IEEE 802.3 (Ethernet)', 'IEEE 802.3az (Energy-Efficient Ethernet)'],
  },
  front: {
    width: 400,
    height: 100,
    style: 'rack-1u',
    accent: 'var(--nq-ccna)',
    ports: [
      { id: 'p1', x: 40, y: 50, w: 26, h: 22, type: 'rj45', label: 'Port 1', speed: '1 Gbps', purpose: 'Any device.' },
      { id: 'p2', x: 72, y: 50, w: 26, h: 22, type: 'rj45', label: 'Port 2', speed: '1 Gbps', purpose: 'Any device.' },
      { id: 'p3', x: 104, y: 50, w: 26, h: 22, type: 'rj45', label: 'Port 3', speed: '1 Gbps', purpose: 'Any device.' },
      { id: 'p4', x: 136, y: 50, w: 26, h: 22, type: 'rj45', label: 'Port 4', speed: '1 Gbps', purpose: 'Any device.' },
      { id: 'p5', x: 168, y: 50, w: 26, h: 22, type: 'rj45', label: 'Port 5', speed: '1 Gbps', purpose: 'Any device.' },
      { id: 'p6', x: 200, y: 50, w: 26, h: 22, type: 'rj45', label: 'Port 6', speed: '1 Gbps', purpose: 'Any device.' },
      { id: 'p7', x: 232, y: 50, w: 26, h: 22, type: 'rj45', label: 'Port 7', speed: '1 Gbps', purpose: 'Any device.' },
      { id: 'p8', x: 264, y: 50, w: 26, h: 22, type: 'rj45', label: 'Port 8 / Uplink', speed: '1 Gbps', purpose: 'Usually goes up to the router or the main switch.' },
      { id: 'pwr', x: 360, y: 50, w: 22, h: 22, type: 'power', label: 'Power', purpose: 'DC adapter in.' },
    ],
    leds: [
      { id: 'pwr', x: 320, y: 30, label: 'Power', meanings: ['Green = on', 'Off = unplugged'] },
    ],
    label: '8-port gigabit · no config needed',
  },
  decision: {
    title: 'How the switch learns who is where',
    steps: [
      { when: 'Any frame arrives', does: 'Writes down the source MAC → the port it came in on. That is the MAC address table.' },
      { when: 'Destination MAC is already in the table', does: 'Sends out only the matching port. Nobody else sees it.' },
      { when: 'Destination MAC is unknown', does: 'Floods the frame out every port except the one it arrived on. The owner will reply, and then the switch learns their port too.' },
      { when: 'A MAC has been quiet for 5 minutes', does: 'Removes it from the table. Better to re-learn than to keep stale entries.' },
    ],
  },
  examples: [
    { scenario: 'Home office', detail: 'A 5-port switch extends one wall jack into a printer, NAS and PC.' },
    { scenario: 'Small classroom', detail: '16-port unmanaged switch hangs off the main switch upstairs.' },
  ],
  problems: [
    { symptom: 'Everything works, but a PC disappears off the network', cause: 'PC moved to another port and the MAC table is temporarily out of date.', fix: 'Wait 5 minutes for the entry to age out, or unplug and replug to send a new frame.' },
    { symptom: 'Loop — the network storms', cause: 'Somebody plugged a cable from one port back into another on the same switch.', fix: 'Unplug the offending cable. Unmanaged switches have no STP — managed switches do.' },
  ],
  checks: [
    {
      q: 'You plug a new PC in. The switch floods the first frame. Why?',
      options: ['Because the switch does not know which port the destination MAC lives on', 'Because every frame is always flooded', 'Because the PC has not booted yet'],
      answer: 0,
      explain: 'Unknown-unicast flooding — the same rule applies to every switch. As soon as the destination replies, the switch learns their port and stops flooding that MAC.',
    },
  ],
}

/* ═══════════════════════════════ MANAGED SWITCH ═══════════════════════════════ */
const managedSwitch: DeviceInfo = {
  id: 'managed-switch',
  name: 'Managed Switch',
  tagline: 'A switch you can configure — VLANs, STP, ACLs, the lot.',
  family: 'switching',
  layer: 'Layer 2 (L3 on higher-end models)',
  identity: {
    what: 'Same job as an unmanaged switch — learn MACs, forward frames — plus a CLI and/or web UI for VLANs, trunks, STP, port security, QoS, ACLs, SNMP and more.',
    where: ['Every office IDF closet', 'Data-centre top-of-rack', 'Anywhere you need VLANs'],
    standards: ['IEEE 802.1Q (VLAN tags)', 'IEEE 802.1D / 802.1w (STP/RSTP)', 'IEEE 802.3ad (LACP)', '802.1X (auth)'],
  },
  front: {
    width: 400,
    height: 120,
    style: 'rack-1u',
    accent: 'var(--nq-ccna)',
    ports: [
      ...Array.from({ length: 24 }).map((_, i) => ({
        id: `p${i + 1}`,
        x: 20 + (i % 12) * 22,
        y: 40 + Math.floor(i / 12) * 26,
        w: 18,
        h: 20,
        type: 'rj45' as const,
        label: `Gi1/0/${i + 1}`,
        speed: '1 Gbps',
        purpose: i === 0 ? 'Usually an uplink on a managed switch.' : 'Any device.',
      })),
      { id: 'sfp1', x: 300, y: 40, w: 32, h: 20, type: 'sfp', label: 'Gi1/1/1 SFP', speed: '1 Gbps fibre', purpose: 'SFP slot — insert a module for fibre or long-reach copper.' },
      { id: 'sfp2', x: 300, y: 66, w: 32, h: 20, type: 'sfp', label: 'Gi1/1/2 SFP', speed: '1 Gbps fibre', purpose: 'Second SFP slot.' },
    ],
    leds: [
      { id: 'sys', x: 350, y: 30, label: 'SYST', meanings: ['Green solid = booted and healthy', 'Amber = POST failed, fault', 'Blinking = booting'] },
      { id: 'stat', x: 370, y: 30, label: 'STAT', meanings: ['Green = LEDs showing link status', 'Off = LEDs turned off to save power'] },
    ],
    label: '24 × Gigabit + 2 SFP  ·  Cisco Catalyst 2960 class',
  },
  back: {
    width: 400,
    height: 100,
    style: 'rack-1u',
    accent: 'var(--nq-ccna)',
    ports: [
      { id: 'con', x: 30, y: 45, w: 22, h: 20, type: 'console', label: 'Console (RJ45)', purpose: 'Roll-over cable to a laptop. First-boot config happens here.' },
      { id: 'usb', x: 62, y: 45, w: 20, h: 16, type: 'usb', label: 'USB (config)', purpose: 'Modern alternative to the roll-over cable.' },
      { id: 'mgmt', x: 94, y: 45, w: 22, h: 20, type: 'rj45', label: 'Mgmt Ethernet', purpose: 'Out-of-band management port — separate from user traffic.' },
      { id: 'pwr1', x: 280, y: 40, w: 30, h: 26, type: 'power', label: 'PSU-A', purpose: 'Primary power supply.' },
      { id: 'pwr2', x: 320, y: 40, w: 30, h: 26, type: 'power', label: 'PSU-B (redundant)', purpose: 'Second PSU. Plug into a different circuit for real redundancy.' },
    ],
    leds: [],
    label: 'Back panel',
  },
  decision: {
    title: 'Same forwarding, plus VLANs',
    steps: [
      { when: 'Frame arrives on an access port', does: 'Tags it with that port\'s VLAN before lookup.' },
      { when: 'Frame arrives on a trunk port', does: 'Reads the 802.1Q tag that is already there.' },
      { when: 'Looking up MAC table', does: 'Only matches entries with the same VLAN. A VLAN is a separate MAC table.' },
      { when: 'Frame leaves an access port', does: 'Strips the VLAN tag.' },
      { when: 'Frame leaves a trunk port', does: 'Keeps the VLAN tag so the other switch knows what to do.' },
    ],
  },
  examples: [
    { scenario: 'Office IDF', detail: 'Catalyst 2960 in each floor closet. Users on VLAN 10, phones on VLAN 20.' },
    { scenario: 'Data centre ToR', detail: 'Nexus 9000 at the top of every rack, 10/25 Gbps to servers, 40/100 Gbps uplink to spine.' },
  ],
  problems: [
    { symptom: 'Port light is orange instead of green', cause: 'STP is blocking the port to prevent a loop.', fix: 'Check whether a loop exists. `show spanning-tree` tells you the state.' },
    { symptom: 'Users in VLAN 10 cannot reach anything', cause: 'No VLAN 10 SVI (or the gateway address is wrong).', fix: 'On an L3 switch: `interface Vlan10` + `ip address ...`. On an L2 switch: add the VLAN to the trunk going to the router.' },
    { symptom: 'Lost your password', cause: '…life.', fix: 'Console in, hit break during boot, enter ROMMON, set the config-register to skip startup-config.' },
  ],
  checks: [
    {
      q: 'You need VLAN 20 to cross the cable between two switches. The cable is on ports that are currently access VLAN 1. What do you change?',
      options: ['Nothing — access ports carry every VLAN', 'Make both ends a trunk and add VLAN 20 to the allowed list', 'Put one end in VLAN 20'],
      answer: 1,
      explain: 'Access ports belong to exactly one VLAN. To carry several VLANs on one cable, both ends must be trunks (802.1Q). Each frame leaves tagged with its VLAN ID so the other switch knows where it belongs.',
    },
  ],
}

/* ═══════════════════════════════ ROUTER ═══════════════════════════════ */
const router: DeviceInfo = {
  id: 'router',
  name: 'Router (Cisco ISR class)',
  tagline: 'Picks the next hop to any network in the world.',
  family: 'routing',
  layer: 'Layer 3',
  identity: {
    what: 'A Layer-3 forwarder. Reads the destination IP of every packet, looks it up in a routing table, sends it out the interface that heads closer to the destination. Runs routing protocols (OSPF, EIGRP, BGP) to fill that table.',
    where: ['Office edge to ISP', 'Between branches over MPLS or VPN', 'At the top of every enterprise design'],
    standards: ['RFC 791 (IP)', 'OSPF (RFC 2328)', 'BGP (RFC 4271)', 'IEEE 802.1Q (subinterfaces for router-on-a-stick)'],
  },
  front: {
    width: 400,
    height: 120,
    style: 'rack-1u',
    accent: 'var(--nq-ok)',
    ports: [
      { id: 'gi00', x: 30, y: 50, w: 28, h: 22, type: 'rj45', label: 'Gi0/0/0', speed: '1 Gbps', purpose: 'Usually WAN — toward your ISP or upstream router.' },
      { id: 'gi01', x: 66, y: 50, w: 28, h: 22, type: 'rj45', label: 'Gi0/0/1', speed: '1 Gbps', purpose: 'Usually LAN — toward your switch.' },
      { id: 'gi02', x: 102, y: 50, w: 28, h: 22, type: 'rj45', label: 'Gi0/0/2', speed: '1 Gbps', purpose: 'Spare LAN or DMZ.' },
      { id: 'gi03', x: 138, y: 50, w: 28, h: 22, type: 'rj45', label: 'Gi0/0/3', speed: '1 Gbps', purpose: 'Spare.' },
      { id: 'sfp', x: 200, y: 50, w: 34, h: 22, type: 'sfp', label: 'SFP slot', speed: '1 Gbps fibre', purpose: 'Fibre uplink.' },
    ],
    leds: [
      { id: 'sys', x: 260, y: 30, label: 'SYS', meanings: ['Green solid = IOS loaded, healthy', 'Amber = boot failure'] },
      { id: 'act', x: 280, y: 30, label: 'ACT', meanings: ['Blinking = forwarding packets'] },
    ],
    label: 'Cisco ISR 4331 · 4 × Gigabit + 1 SFP',
  },
  back: {
    width: 400,
    height: 100,
    style: 'rack-1u',
    accent: 'var(--nq-ok)',
    ports: [
      { id: 'con', x: 30, y: 45, w: 22, h: 20, type: 'console', label: 'Console (RJ45)', purpose: 'First-boot CLI access.' },
      { id: 'aux', x: 62, y: 45, w: 22, h: 20, type: 'aux', label: 'AUX', purpose: 'Auxiliary port. Modem dial-in (rarely used today).' },
      { id: 'usb1', x: 94, y: 45, w: 20, h: 16, type: 'usb', label: 'USB 1', purpose: 'For a config thumb drive or 4G dongle.' },
      { id: 'usb2', x: 118, y: 45, w: 20, h: 16, type: 'usb', label: 'USB 2', purpose: 'Second USB.' },
      { id: 'pwr', x: 320, y: 40, w: 32, h: 26, type: 'power', label: 'AC in', purpose: 'Grounded mains input.' },
    ],
    leds: [],
    label: 'Back panel',
  },
  decision: {
    title: 'Routing a packet, one hop',
    steps: [
      { when: 'Packet arrives', does: 'Reads the destination IP. Strips the incoming Ethernet header.' },
      { when: 'Looks up the routing table', does: 'Longest-prefix match — the most specific route wins. No match? Use the default route, or drop.' },
      { when: 'Route picked', does: 'Finds the next-hop IP. Uses ARP to find its MAC. Builds a new Ethernet header with that MAC as destination.' },
      { when: 'Sends out the chosen interface', does: 'Decrements TTL. If TTL hits 0, drops the packet and sends ICMP Time Exceeded.' },
    ],
  },
  examples: [
    { scenario: 'Small office', detail: 'ISR 4331 at the edge, OSPF area 0, one link to ISP.' },
    { scenario: 'Enterprise WAN', detail: 'ISR 4451 at each branch, MPLS private circuit + Internet backup, BGP to the ISP.' },
    { scenario: 'Dual-ISP (p4l3)', detail: 'Two separate ISPs, BGP local-pref and AS-path prepend for traffic engineering.' },
  ],
  problems: [
    { symptom: 'Route works, but only one way', cause: 'Return path missing — the other side has no route back.', fix: 'Add a matching route on the other router. Asymmetric routing also breaks stateful firewalls.' },
    { symptom: 'Intermittent drops on a WAN link', cause: 'MTU mismatch — fragmentation overhead.', fix: 'Match MTUs on both sides (often `ip mtu 1400` for IPsec tunnels).' },
    { symptom: 'Console password forgotten', cause: 'Life, again.', fix: 'Power cycle, hit break during boot, enter ROMMON, `confreg 0x2142`, reload, ignore startup-config.' },
  ],
  checks: [
    {
      q: 'Router has routes 10.0.0.0/8 via A, 10.1.0.0/16 via B, 10.1.2.0/24 via C. A packet destined for 10.1.2.5 goes out which?',
      options: ['A — first one found', 'B — more specific', 'C — most specific prefix wins'],
      answer: 2,
      explain: 'Longest-prefix match. /24 is more specific than /16, which is more specific than /8. Administrative distance only matters when two routes have the same prefix length.',
    },
  ],
}

/* ═══════════════════════════════ HOME WI-FI ROUTER ═══════════════════════════════ */
const homeRouter: DeviceInfo = {
  id: 'home-router',
  name: 'Home Wi-Fi Router',
  tagline: 'Four devices pretending to be one box.',
  family: 'wan-edge',
  layer: 'Layer 2 + 3 + NAT + Wi-Fi',
  identity: {
    what: 'The plastic box in your living room. Inside: a small router (with NAT and DHCP), a 4-port Ethernet switch, a Wi-Fi access point and often a small firewall — all sharing one CPU.',
    where: ['Every home', 'Cafes and small offices that never bought proper kit'],
    standards: ['IEEE 802.11ax (Wi-Fi 6)', 'IEEE 802.3 (Ethernet)', 'RFC 1918 (private IPs) + NAT'],
  },
  front: {
    width: 280,
    height: 200,
    style: 'rack-home',
    accent: 'var(--nq-ccnp)',
    ports: [],
    leds: [
      { id: 'pwr', x: 40, y: 30, label: 'Power', meanings: ['Green = on'] },
      { id: 'net', x: 90, y: 30, label: 'Internet', meanings: ['Green = WAN link up and DHCP got an IP', 'Amber = link but no IP', 'Off = no WAN cable'] },
      { id: '2g', x: 140, y: 30, label: 'Wi-Fi 2.4 GHz', meanings: ['Green = radio on, at least one client', 'Blinking = data'] },
      { id: '5g', x: 190, y: 30, label: 'Wi-Fi 5 GHz', meanings: ['Green = radio on'] },
      { id: 'lan', x: 240, y: 30, label: 'LAN', meanings: ['Blinking = traffic on a LAN port'] },
    ],
    label: 'TP-Link / Netgear / Google Nest class',
  },
  back: {
    width: 280,
    height: 160,
    style: 'rack-home',
    accent: 'var(--nq-ccnp)',
    ports: [
      { id: 'wan', x: 30, y: 70, w: 32, h: 26, type: 'rj45', label: 'WAN / Internet (yellow)', purpose: 'Plug the cable from your ONT or modem here. This is the outside.', tip: 'The WAN jack is deliberately a different colour from the LAN jacks. Mixing them up is the #1 home-network mistake.' },
      { id: 'l1', x: 74, y: 70, w: 28, h: 26, type: 'rj45', label: 'LAN 1', purpose: 'Plug in a device that needs wired Ethernet.' },
      { id: 'l2', x: 108, y: 70, w: 28, h: 26, type: 'rj45', label: 'LAN 2', purpose: 'Second wired device.' },
      { id: 'l3', x: 142, y: 70, w: 28, h: 26, type: 'rj45', label: 'LAN 3', purpose: 'Third.' },
      { id: 'l4', x: 176, y: 70, w: 28, h: 26, type: 'rj45', label: 'LAN 4', purpose: 'Fourth.' },
      { id: 'usb', x: 215, y: 72, w: 22, h: 18, type: 'usb', label: 'USB', purpose: 'Share a USB drive on the network, or plug in a 4G backup dongle.' },
      { id: 'pwr', x: 245, y: 70, w: 22, h: 26, type: 'power', label: 'Power (DC)', purpose: '12 V adapter.' },
    ],
    leds: [],
    label: 'Four-in-one: router + switch + AP + NAT',
  },
  decision: {
    title: 'What happens to a packet from your phone to Google',
    steps: [
      { when: 'Phone sends to 142.250.x.x', does: 'Wi-Fi radio receives the frame, hands it to the internal switch.' },
      { when: 'Switch forwards to the internal router', does: 'Router looks at the IP — not a private range, so it hits the default route.' },
      { when: 'NAT rewrites the source', does: 'Source IP 192.168.1.42 becomes the public IP the ISP gave you. Source port remembered in the NAT table.' },
      { when: 'Packet goes out the WAN port', does: 'Out to the ONT, then the ISP, then Google.' },
      { when: 'Reply comes back', does: 'NAT table reverses the lookup, rewrites destination IP back to 192.168.1.42, hands it to the switch and Wi-Fi.' },
    ],
  },
  examples: [
    { scenario: 'Your home', detail: 'ONT → home router (WAN port yellow) → Wi-Fi for phones, Ethernet for the TV.' },
    { scenario: 'Mesh', detail: 'Google Nest Wifi — one router + two satellites that talk to each other.' },
  ],
  problems: [
    { symptom: 'Wi-Fi works, internet does not', cause: 'WAN side of the router did not get a public IP from the ISP.', fix: 'Reboot the ONT first (it holds the session), then the router.' },
    { symptom: 'Neighbours\' Wi-Fi is dragging yours down', cause: '2.4 GHz band is crowded and has only 3 non-overlapping channels.', fix: 'Switch to 5 GHz if devices support it. On 2.4 GHz pick channel 1, 6 or 11 based on a scan.' },
    { symptom: 'Only half the house gets good signal', cause: 'One AP cannot cover the whole floor, especially with thick walls.', fix: 'Add a mesh satellite, not a Wi-Fi extender (extenders halve the bandwidth).' },
  ],
  checks: [
    {
      q: 'Your phone gets 192.168.1.42 from the router. How do you reach 142.250.200.78 on the public internet?',
      options: ['Phone IP is directly routable on the internet', 'Router uses NAT to swap the private source IP for its public WAN IP', 'ISP assigns you a new public IP each session'],
      answer: 1,
      explain: 'RFC 1918 addresses cannot be routed on the public internet. The home router swaps your private source IP for its WAN public IP (PAT — port address translation) and remembers the mapping so replies find their way back.',
    },
  ],
}

/* ═══════════════════════════════ ONT ═══════════════════════════════ */
const ont: DeviceInfo = {
  id: 'ont',
  name: 'ONT (Optical Network Terminal)',
  tagline: 'The box Jio or Airtel bolts to your wall.',
  family: 'wan-edge',
  layer: 'Layer 1/2 (fibre → Ethernet)',
  identity: {
    what: 'The endpoint of a fibre run from the ISP. Converts the light coming down the glass into Ethernet frames for your home router. Authenticates against the OLT at the exchange.',
    where: ['Mounted on a wall inside every fibre-to-the-home (FTTH) installation', 'India: Jio, Airtel, BSNL, ACT — all ship an ONT'],
    standards: ['ITU-T G.984 (GPON)', 'ITU-T G.987 (XG-PON)', 'IEEE 802.3 (Ethernet on the user side)'],
  },
  front: {
    width: 280,
    height: 200,
    style: 'ont',
    accent: 'var(--nq-ccnp)',
    ports: [],
    leds: [
      { id: 'pwr', x: 30, y: 30, label: 'PWR', meanings: ['Green = on', 'Off = unplugged'] },
      { id: 'pon', x: 70, y: 30, label: 'PON', meanings: ['Solid green = registered with OLT', 'Blinking = trying to register', 'Off = no fibre signal'] },
      { id: 'los', x: 110, y: 30, label: 'LOS', meanings: ['Red = Loss of Signal — the ISP fibre is cut or the connector is dirty', 'Off = good (this is the normal state)'], },
      { id: 'lan1', x: 150, y: 30, label: 'LAN1', meanings: ['Green = link up on LAN1 — typically to your home router'] },
      { id: 'lan2', x: 190, y: 30, label: 'LAN2', meanings: ['Green = link up on LAN2'] },
      { id: 'tel', x: 230, y: 30, label: 'TEL', meanings: ['Green = VoIP phone registered', 'Off = not used'] },
    ],
    label: 'Fibre-to-the-home terminal · ONU/ONT',
  },
  back: {
    width: 280,
    height: 160,
    style: 'ont',
    accent: 'var(--nq-ccnp)',
    ports: [
      { id: 'pon', x: 30, y: 70, w: 32, h: 24, type: 'gpon', label: 'PON (fibre in)', purpose: 'Single-mode fibre from the ISP. Usually a green or blue SC/APC connector.', tip: 'Never touch the fibre end — even tiny dust turns this into a red LOS light.' },
      { id: 'lan1', x: 74, y: 70, w: 28, h: 26, type: 'rj45', label: 'LAN 1 (Gigabit)', purpose: 'Plug the WAN side of your home router in here.' },
      { id: 'lan2', x: 108, y: 70, w: 28, h: 26, type: 'rj45', label: 'LAN 2', purpose: 'Second Ethernet, if you want a wired PC straight off the ONT.' },
      { id: 'tel1', x: 142, y: 72, w: 22, h: 22, type: 'rj11', label: 'TEL 1 (RJ11)', purpose: 'Analog phone jack. ISP provides VoIP over the fibre.' },
      { id: 'tel2', x: 168, y: 72, w: 22, h: 22, type: 'rj11', label: 'TEL 2', purpose: 'Second phone line.' },
      { id: 'rst', x: 200, y: 78, w: 12, h: 12, type: 'aux', label: 'Reset', purpose: 'Recessed pinhole. Holding it 10 s factory-resets the ONT.' },
      { id: 'pwr', x: 230, y: 70, w: 30, h: 26, type: 'power', label: 'Power (12 V)', purpose: 'Wall adapter. Do not unplug mid-call — the ISP loses the session briefly.' },
    ],
    leds: [],
    label: 'Fibre in · Ethernet out · phones · power',
  },
  decision: {
    title: 'What the ONT actually does',
    steps: [
      { when: 'Fibre carries a flash of light', does: 'Photodiode turns it into an electrical signal.' },
      { when: 'Signal decoded', does: 'ONT checks the frame is addressed to it (GPON shares one fibre between several homes, each tagged with an ONU-ID).' },
      { when: 'Ethernet frame extracted', does: 'Pushes it out LAN1 to whatever is plugged in.' },
      { when: 'Your router sends upstream', does: 'ONT waits for the OLT to grant it a timeslot, then transmits. All uplink is scheduled — that is how one fibre serves 32+ homes.' },
    ],
  },
  examples: [
    { scenario: 'Jio Fiber', detail: 'Green SC connector, Jio-branded ONT, LAN1 goes to the Jio-provided Wi-Fi router.' },
    { scenario: 'Airtel Xstream Fiber', detail: 'Same idea — different box, same GPON standard underneath.' },
    { scenario: 'You bring your own router', detail: 'Take the ONT LAN1 cable out of the ISP router and into your own router\'s WAN port. Call the ISP for PPPoE credentials if they use them.' },
  ],
  problems: [
    { symptom: 'LOS light is red', cause: 'The fibre is cut, disconnected, or the connector face is dirty.', fix: 'Do not try to unplug the fibre yourself — call the ISP. If you must, clean with a proper fibre cleaner.' },
    { symptom: 'PON light blinking forever', cause: 'Fibre reaches the ONT, but the ONT cannot register with the OLT. Often an ISP provisioning issue.', fix: 'Call the ISP. Power cycling rarely helps — the OLT has to authorise your ONT\'s serial number.' },
    { symptom: 'Slow speed, but link is up', cause: 'ISP shares the PON among many homes; contention during peak hours.', fix: 'Real. Little you can do on your side. Try a speed test at 3 AM to prove the link itself is fine.' },
  ],
  checks: [
    {
      q: 'The LOS light on your ONT is red. What has most likely happened?',
      options: ['Your home router has crashed', 'The fibre signal from the ISP has been lost', 'Your Wi-Fi password is wrong'],
      answer: 1,
      explain: 'LOS = Loss of Signal. The ONT is not seeing any light on the fibre input. Usually a cut or disconnected fibre between your home and the exchange. This is an ISP-side problem.',
    },
  ],
}

/* ═══════════════════════════════ FIREWALL ═══════════════════════════════ */
const firewall: DeviceInfo = {
  id: 'firewall',
  name: 'Stateful Firewall',
  tagline: 'Remembers who started every conversation.',
  family: 'security',
  layer: 'Layer 3/4 (and up for NGFW)',
  identity: {
    what: 'A router that keeps a state table. When a host inside starts a TCP connection, the firewall writes the 5-tuple (src IP, src port, dst IP, dst port, protocol) into its state table. Return packets that match an entry are allowed. Unsolicited packets from outside are dropped by default.',
    where: ['Right behind the WAN router', 'Between server zones in a data centre', 'Between office departments for internal segmentation'],
    standards: ['Cisco ASA / FTD', 'Palo Alto, Fortinet, Check Point', 'pfSense / OPNsense (open source)'],
  },
  front: {
    width: 400,
    height: 120,
    style: 'rack-1u',
    accent: 'var(--nq-err)',
    ports: [
      { id: 'out', x: 30, y: 50, w: 28, h: 22, type: 'rj45', label: 'outside (Gi0/0)', speed: '1 Gbps', purpose: 'Untrusted zone — the internet.' },
      { id: 'in', x: 66, y: 50, w: 28, h: 22, type: 'rj45', label: 'inside (Gi0/1)', speed: '1 Gbps', purpose: 'Trusted zone — your LAN.' },
      { id: 'dmz', x: 102, y: 50, w: 28, h: 22, type: 'rj45', label: 'DMZ (Gi0/2)', speed: '1 Gbps', purpose: 'Semi-trusted — public-facing servers.' },
      { id: 'mgmt', x: 138, y: 50, w: 28, h: 22, type: 'rj45', label: 'mgmt', purpose: 'Management only — never carries user traffic.' },
      { id: 'sfp', x: 200, y: 50, w: 32, h: 22, type: 'sfp', label: 'SFP', speed: '1/10 Gbps fibre', purpose: 'High-speed uplink.' },
    ],
    leds: [
      { id: 'pwr', x: 260, y: 30, label: 'PWR', meanings: ['Green = on'] },
      { id: 'sts', x: 280, y: 30, label: 'STS', meanings: ['Green = healthy', 'Amber = hardware fault', 'Blinking = booting'] },
      { id: 'act', x: 300, y: 30, label: 'ACT', meanings: ['Blinking = processing packets'] },
      { id: 'vpn', x: 320, y: 30, label: 'VPN', meanings: ['Green = at least one tunnel established'] },
    ],
    label: 'Cisco ASA 5506-X class',
  },
  decision: {
    title: 'Allow or drop?',
    steps: [
      { when: 'Packet arrives on outside interface', does: 'Search the state table for a matching return flow.' },
      { when: 'Match found', does: 'Allow. Update counters and idle timer.' },
      { when: 'No match found', does: 'Search the access list for the interface. Allow only if explicitly permitted. Default: drop and log.' },
      { when: 'Packet arrives on inside interface (new flow)', does: 'Check outbound policy. Allowed? Create a state entry, NAT if configured, send out.' },
      { when: 'Idle flow sits in state table', does: 'After the timeout (default 1 hour TCP, 2 min UDP), the entry is removed. Next packet starts a new flow.' },
    ],
  },
  examples: [
    { scenario: 'Small office', detail: 'ASA 5506 between the ISP router and the LAN. Outbound allowed, inbound blocked except ports 80/443 to a DMZ web server.' },
    { scenario: 'Data centre', detail: 'Palo Alto PA-5200 series between every server zone — east-west segmentation.' },
    { scenario: 'NGFW features', detail: 'On top of Layer 3/4 rules: SSL decryption, URL filtering, IPS signatures, application-aware policy (block YouTube, allow Teams).' },
  ],
  problems: [
    { symptom: 'Outbound works, some returns do not', cause: 'Asymmetric routing — reply came back a different way and did not hit the firewall that has the state entry.', fix: 'Fix routing so both directions of a flow cross the same firewall. Or use a firewall cluster that syncs state.' },
    { symptom: 'VoIP calls drop after 30 seconds', cause: 'UDP idle timeout too short.', fix: 'Extend UDP timeout or, better, enable SIP application inspection so the firewall understands the call and keeps the state open.' },
    { symptom: 'Users bypass the firewall with a VPN', cause: 'Allowed outbound UDP 1194, or TCP 443 to a public VPN service.', fix: 'Use NGFW app-ID or URL filtering to match the VPN service itself, not just the port.' },
  ],
  checks: [
    {
      q: 'A stateful firewall is configured to block all inbound traffic. You browse the web from inside — does the reply get through?',
      options: ['No, because inbound is blocked', 'Yes, because the firewall remembers you started the flow', 'Yes, but only for HTTP'],
      answer: 1,
      explain: 'That is the whole point of "stateful". When your browser sent the request out, the firewall wrote an entry: "this flow is mine". Reply packets that match that entry are allowed back in. Unsolicited inbound traffic has no matching state and is dropped.',
    },
  ],
}

/* ═══════════════════════════════ ACCESS POINT ═══════════════════════════════ */
const accessPoint: DeviceInfo = {
  id: 'access-point',
  name: 'Wi-Fi Access Point',
  tagline: 'A radio that speaks Ethernet on one side and Wi-Fi on the other.',
  family: 'wireless-services',
  layer: 'Layer 1/2 (radio ↔ Ethernet bridge)',
  identity: {
    what: 'A device with one or more radios (2.4 GHz, 5 GHz, 6 GHz) and one Ethernet uplink. Broadcasts an SSID, lets clients associate, bridges their traffic onto the wired network. In enterprise, APs are "thin" — controlled by a WLC.',
    where: ['Office ceiling', 'Home (built into the Wi-Fi router)', 'Outdoor (weather-proof, sector antennas)'],
    standards: ['IEEE 802.11a/b/g/n/ac/ax/be', 'IEEE 802.1X (WPA2/3-Enterprise)', 'CAPWAP (AP ↔ WLC tunnel)'],
  },
  front: {
    width: 280,
    height: 200,
    style: 'ap-ceiling',
    accent: 'var(--nq-beginner)',
    ports: [],
    leds: [
      { id: 'sts', x: 140, y: 30, label: 'Status ring', meanings: ['Solid green = healthy and registered with WLC', 'Blinking blue = joining / discovering WLC', 'Amber = no uplink or bad config', 'Red = hardware fault'] },
    ],
    label: 'Cisco Catalyst 9115 class · ceiling-mount · 4×4 MIMO',
  },
  back: {
    width: 280,
    height: 160,
    style: 'ap-ceiling',
    accent: 'var(--nq-beginner)',
    ports: [
      { id: 'lan', x: 80, y: 70, w: 36, h: 28, type: 'rj45', label: 'LAN / PoE', speed: 'Multi-Gig (2.5/5 Gbps)', purpose: 'Plug into a PoE switch. Carries both data and power — one cable does everything.', tip: 'PoE+ (30 W) or PoE++ (60 W) required for Wi-Fi 6 APs — regular PoE (15 W) may undervolt it.' },
      { id: 'con', x: 124, y: 72, w: 22, h: 20, type: 'console', label: 'Console (RJ45)', purpose: 'For out-of-band config if the radio is down.' },
      { id: 'usb', x: 154, y: 72, w: 20, h: 16, type: 'usb', label: 'USB', purpose: 'Some APs support BLE or Zigbee plugins here.' },
      { id: 'rst', x: 184, y: 78, w: 12, h: 12, type: 'aux', label: 'Reset', purpose: 'Pinhole. Factory-reset when held for 20 s.' },
    ],
    leds: [],
    label: 'One cable does everything (PoE)',
  },
  decision: {
    title: 'How a laptop joins the Wi-Fi',
    steps: [
      { when: 'AP broadcasts beacons', does: 'Every 100 ms on the chosen channel: "I am SSID X, here is my capability list."' },
      { when: 'Laptop hears beacon, picks this AP', does: 'Sends Probe, then Authentication, then Association request.' },
      { when: 'Security handshake', does: 'WPA2/3 4-way handshake with the AP (or with the RADIUS server behind it for 802.1X).' },
      { when: 'Association complete', does: 'AP bridges the laptop\'s frames onto the wired LAN with the laptop\'s MAC as source. From the wired network\'s point of view, the laptop is just another Ethernet host.' },
      { when: 'Laptop moves closer to a different AP', does: 'Signal from the far AP gets weaker. Laptop decides to roam — sends an association request to the new AP. Fast-roaming (802.11r) keeps the handshake short.' },
    ],
  },
  examples: [
    { scenario: 'Office', detail: 'Catalyst 9115 AP on the ceiling every 15 m. All connected to a Catalyst 9800 WLC at the core.' },
    { scenario: 'Home', detail: 'The AP is inside your home router — same silicon, simpler config.' },
    { scenario: 'Outdoor', detail: 'Cisco IW6300 on a lamp post, sector antenna pointed at a parking lot.' },
  ],
  problems: [
    { symptom: 'Wi-Fi works near the AP but cuts out down the hall', cause: 'Signal-to-noise ratio collapses with distance. Walls, fridges and microwaves make it worse.', fix: 'Add another AP. Do not buy a higher-power single AP — the clients cannot shout back.' },
    { symptom: 'Many APs, clients stick to the weak one', cause: 'Client-side roaming decision. Some clients are "sticky".', fix: 'Enable 802.11k/v/r for assisted roaming. Worst case, set minimum RSSI on the AP so it kicks distant clients off.' },
    { symptom: 'AP light is amber and will not join WLC', cause: 'No DHCP option 43 / DNS record telling it where the WLC is.', fix: 'Configure DHCP option 43 on the VLAN the AP is in, or set the WLC IP statically on the AP (`capwap ap primary-base ...`).' },
  ],
  checks: [
    {
      q: 'You need to power a Wi-Fi 6 AP via Ethernet. What level of PoE do you need?',
      options: ['Regular PoE (15.4 W) is fine', 'PoE+ (30 W) or higher — Wi-Fi 6 APs need it', 'PoE is not supported on Wi-Fi 6 APs'],
      answer: 1,
      explain: 'Wi-Fi 6 APs with 4×4 or 8×8 MIMO and multi-gig uplinks draw more than 15 W. They negotiate PoE+ (802.3at, 30 W) at minimum; some need PoE++ (802.3bt, 60–90 W).',
    },
  ],
}

/* ═══════════════════════════════ SERVER ═══════════════════════════════ */
const server: DeviceInfo = {
  id: 'server',
  name: 'Server',
  tagline: 'The box that answers when clients ask.',
  family: 'wireless-services',
  layer: 'Layer 7 — service',
  identity: {
    what: 'A computer optimised for serving requests. Rack-mounted (1U–4U), dual power supplies, dual NICs, lots of RAM, fast storage. Runs Linux or Windows and any number of services: DHCP, DNS, web, database, file share, VM host.',
    where: ['Office server room', 'Data centre', 'Cloud (AWS/Azure VMs are servers you rent)'],
    standards: ['x86 / ARM architecture', 'Varies by service (HTTP, DNS, SMB, NFS, …)'],
  },
  front: {
    width: 400,
    height: 140,
    style: 'rack-1u',
    accent: 'var(--nq-beginner)',
    ports: [
      ...Array.from({ length: 8 }).map((_, i) => ({
        id: `drive${i}`,
        x: 30 + i * 30,
        y: 40,
        w: 22,
        h: 60,
        type: 'aux' as const,
        label: `Drive bay ${i + 1}`,
        purpose: 'Hot-swappable NVMe or SAS drive. Pull one out without shutting the server down.',
      })),
    ],
    leds: [
      { id: 'pwr', x: 300, y: 30, label: 'Power', meanings: ['Green = on', 'Amber = standby', 'Off = unplugged'] },
      { id: 'sts', x: 320, y: 30, label: 'System', meanings: ['Green = healthy', 'Amber = fault — check iLO/iDRAC log'] },
      { id: 'uid', x: 340, y: 30, label: 'UID', meanings: ['Blue = unit identified for technician in the rack'] },
    ],
    label: 'HPE ProLiant / Dell PowerEdge class · 1U',
  },
  back: {
    width: 400,
    height: 120,
    style: 'rack-1u',
    accent: 'var(--nq-beginner)',
    ports: [
      { id: 'nic1', x: 30, y: 50, w: 28, h: 22, type: 'rj45', label: 'NIC 1', speed: '1 Gbps', purpose: 'Production network — usually bonded with NIC 2 for failover.' },
      { id: 'nic2', x: 66, y: 50, w: 28, h: 22, type: 'rj45', label: 'NIC 2', speed: '1 Gbps', purpose: 'Paired with NIC 1.' },
      { id: 'sfp1', x: 102, y: 50, w: 32, h: 22, type: 'sfp', label: 'SFP+ 1', speed: '10 Gbps', purpose: 'Storage network or high-throughput client traffic.' },
      { id: 'sfp2', x: 138, y: 50, w: 32, h: 22, type: 'sfp', label: 'SFP+ 2', speed: '10 Gbps', purpose: 'Paired with SFP+ 1.' },
      { id: 'ilo', x: 180, y: 52, w: 24, h: 20, type: 'rj45', label: 'iLO / iDRAC', purpose: 'Out-of-band management port. Power the server on, update BIOS, see the console — even when the OS is down.' },
      { id: 'usb', x: 212, y: 52, w: 20, h: 16, type: 'usb', label: 'USB', purpose: 'Keyboard / rescue drive.' },
      { id: 'vga', x: 238, y: 50, w: 28, h: 22, type: 'aux', label: 'VGA', purpose: 'Local console. Rarely used — most admins use iLO.' },
      { id: 'pwr1', x: 300, y: 40, w: 30, h: 36, type: 'power', label: 'PSU-1', purpose: 'Primary power supply. Hot-swappable.' },
      { id: 'pwr2', x: 340, y: 40, w: 30, h: 36, type: 'power', label: 'PSU-2', purpose: 'Second PSU. Plug into a different PDU / UPS for real redundancy.' },
    ],
    leds: [],
    label: 'Dual NIC + dual SFP + iLO + dual PSU',
  },
  decision: {
    title: 'How a server handles a request',
    steps: [
      { when: 'Client opens a TCP connection to port 80', does: 'Kernel accepts the SYN, sends SYN-ACK, waits for ACK. Connection is now established and handed to the web server process.' },
      { when: 'Web server reads the request', does: 'Parses the HTTP headers, decides whether to serve static content, call a script, or proxy to another service.' },
      { when: 'Response built', does: 'Sends the HTTP response. Kernel breaks it into segments, wraps each in TCP, then IP, then Ethernet — and the NIC puts it on the wire.' },
      { when: 'One NIC fails', does: 'Bond driver notices, moves all traffic to the surviving NIC. No interruption to the client.' },
    ],
  },
  examples: [
    { scenario: 'DHCP/DNS server', detail: 'Windows Server 2022 or a Linux box running ISC DHCP + BIND. Small footprint, critical service.' },
    { scenario: 'Web server', detail: 'Nginx on Linux listening on 80/443, reverse-proxying to app servers behind it.' },
    { scenario: 'VM host', detail: 'VMware ESXi or Proxmox. One physical server hosts 20 virtual ones.' },
  ],
  problems: [
    { symptom: 'Server is up, service is not answering', cause: 'Service crashed but the OS is fine, or firewall rule blocks the port.', fix: '`systemctl status <svc>` / Windows Services. Check `iptables` / Windows firewall on the host itself.' },
    { symptom: 'One PSU light is amber', cause: 'That PSU lost input power. The other is carrying the full load.', fix: 'Check the PDU breaker. Do not unplug the good PSU until the bad one is fixed.' },
    { symptom: 'iLO / iDRAC address unknown', cause: 'Reset to DHCP, nobody recorded it.', fix: 'Reboot into BIOS and read it, or pull the DHCP lease list on the mgmt VLAN.' },
  ],
  checks: [
    {
      q: 'Why do servers usually have two power supplies?',
      options: ['To double the wattage available', 'So the server survives one PSU failing or one PDU losing power', 'To charge faster'],
      answer: 1,
      explain: 'Each PSU is rated to carry the full server load on its own. Plug them into different PDUs — ideally on different UPS feeds — so a single failure does not take the server down.',
    },
  ],
}

/* ═══════════════════════════════ ALL ═══════════════════════════════ */

export const DEVICES: DeviceInfo[] = [
  utpCable,
  fiberCable,
  nic,
  hub,
  unmanagedSwitch,
  managedSwitch,
  router,
  homeRouter,
  ont,
  firewall,
  accessPoint,
  server,
]

export const deviceById = (id: string) => DEVICES.find((d) => d.id === id)

export const devicesByFamily = (f: DeviceFamily) => DEVICES.filter((d) => d.family === f)

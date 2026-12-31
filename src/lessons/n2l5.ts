import type { LessonSpec } from '../components/AnimatedLesson'

const H = (gu: string, hi: string, en: string) => ({ gu, hi, en })
const BEG = 'var(--nq-beginner)'
const CCNA = 'var(--nq-ccna)'
const WARN = 'var(--nq-warn)'
const OK = 'var(--nq-ok)'
const ERR = 'var(--nq-err)'

/* ═══════════════════ n2l5 · Spanning Tree Protocol ═══════════════════ */

export const n2l5: LessonSpec = {
  why: {
    gu: 'એક કેબલ કાપો તો network બંધ. તો બે કેબલ નાખો — redundant. પણ switch loop એટલે frame **કદી** મરતો નથી: એક broadcast એક micro-second માં પૂરું network ભરી દે. STP એ switches ની goot-samjhot: "આપણે loop તોડીશું, backup રાખીશું."',
    hi: 'एक cable कटे तो network बंद। तो दो cable डालें — redundant। पर switch loop यानी frame **कभी** नहीं मरता: एक broadcast एक micro-second में पूरा network भर देता है। STP switches की आपसी समझ है: "हम loop तोड़ेंगे, backup रखेंगे।"',
    en: 'Cut one cable and the network dies. So you add a second — redundant. But a Layer-2 loop means a frame **never** dies: one broadcast fills the whole network in a microsecond. STP is the agreement between switches: "we will break the loop, but keep the backup ready."',
  },
  steps: [
    {
      ms: 3200,
      label: H('દુખતી રાત — broadcast storm', 'दर्दनाक रात — broadcast storm', 'A painful night — broadcast storm'),
      text: {
        beginner: {
          gu: 'ત્રણ switch ત્રિકોણ માં જોડ્યા — redundancy માટે. PC એ એક broadcast (ARP) મોકલ્યું. SW1 બીજા બે port પર forward કર્યું. SW2 અને SW3 પાછું forward કર્યું. હવે એ જ frame ગોળ ગોળ ફરે છે — કોઈ TTL નથી (Layer 2 પર). CPU 100%, network ઠપ.',
          hi: 'तीन switch त्रिकोण में जोड़े — redundancy के लिए। PC ने एक broadcast (ARP) भेजा। SW1 ने दूसरे दो port पर forward किया। SW2 और SW3 ने फिर forward किया। अब वही frame गोल-गोल घूमता है — कोई TTL नहीं (Layer 2 पर)। CPU 100%, network ठप।',
          en: 'Three switches wired in a triangle for redundancy. A PC sends one broadcast (an ARP). SW1 floods both other ports. SW2 and SW3 flood it onward. The same frame now loops forever — Layer 2 has no TTL. CPU goes 100%, network stops.',
        },
        exam: {
          gu: 'Layer 2 header માં TTL નથી. Loop + flooded frame (broadcast, multicast, unknown unicast) = infinite replication. એને **broadcast storm** કહે છે, અને MAC table પણ અસ્થિર થાય (same MAC અલગ અલગ port પર દેખાય) — એને **MAC flapping** કહે છે.',
          hi: 'Layer 2 header में TTL नहीं है। Loop + flooded frame (broadcast, multicast, unknown unicast) = infinite replication। इसे **broadcast storm** कहते हैं, और MAC table भी अस्थिर होता है (same MAC अलग-अलग port पर दिखे) — इसे **MAC flapping** कहते हैं।',
          en: 'The Layer 2 header has no TTL. Loop + a flooded frame (broadcast, multicast, unknown unicast) = infinite replication — the **broadcast storm**. The MAC table also goes unstable: the same MAC shows up on different ports — **MAC flapping**.',
        },
      },
      scene: (t) => ({
        nodes: [
          { id: 'sw1', x: 400, y: 100, type: 'switch' as const, label: 'SW1', accent: WARN, pulse: true },
          { id: 'sw2', x: 240, y: 320, type: 'switch' as const, label: 'SW2', accent: WARN, pulse: true },
          { id: 'sw3', x: 560, y: 320, type: 'switch' as const, label: 'SW3', accent: WARN, pulse: true },
          { id: 'pc', x: 100, y: 320, type: 'pc' as const, label: 'PC', accent: BEG },
        ],
        links: [
          { id: 'ab', from: 'sw1', to: 'sw2', state: 'up' as const, flowing: true },
          { id: 'ac', from: 'sw1', to: 'sw3', state: 'up' as const, flowing: true },
          { id: 'bc', from: 'sw2', to: 'sw3', state: 'up' as const, flowing: true },
          { id: 'pc-sw2', from: 'pc', to: 'sw2', state: 'up' as const },
        ],
        packets: [
          { id: 'p1', from: 'sw2', to: 'sw1', t: (t * 2) % 1, color: ERR, label: 'BCAST' },
          { id: 'p2', from: 'sw1', to: 'sw3', t: (t * 2 + 0.3) % 1, color: ERR, label: 'BCAST' },
          { id: 'p3', from: 'sw3', to: 'sw2', t: (t * 2 + 0.6) % 1, color: ERR, label: 'BCAST' },
          { id: 'p4', from: 'sw1', to: 'sw2', t: (t * 2 + 0.15) % 1, color: ERR, label: 'BCAST' },
          { id: 'p5', from: 'sw3', to: 'sw1', t: (t * 2 + 0.45) % 1, color: ERR, label: 'BCAST' },
        ],
      }),
    },
    {
      ms: 3400,
      label: H('BPDU — switches ekbijane shodhe', 'BPDU — switches आपस में बात करें', 'BPDU — switches find each other'),
      text: {
        beginner: {
          gu: 'STP on કરો. બધા switches દર 2 second પર **BPDU** મોકલે — એક ખાસ frame જેમાં લખ્યું હોય: "મારી priority 32768 છે, મારી MAC આ છે." બધા એકબીજાની BPDU વાંચે, અને સૌથી નાની priority વાળો **Root Bridge** બને — બધાનો કેન્દ્ર.',
          hi: 'STP on करो। सभी switches हर 2 second पर **BPDU** भेजते हैं — एक विशेष frame जिसमें लिखा होता है: "मेरी priority 32768 है, मेरा MAC यह है।" सब एक-दूसरे की BPDU पढ़ते हैं, और सबसे कम priority वाला **Root Bridge** बन जाता है — सबका केंद्र।',
          en: 'Turn STP on. Every 2 seconds each switch sends a **BPDU** — a special frame that says "my priority is 32768, my MAC is this." Everyone reads everyone else is BPDUs, and the switch with the **lowest** priority wins as the **Root Bridge** — the centre of the tree.',
        },
        exam: {
          gu: 'Bridge ID = priority (16 bit) + MAC (48 bit). Priority default 32768, step 4096 ના — એટલે `spanning-tree vlan 1 priority 4096`. Tie thai jay to lower MAC jite. Root election bridge-id ne compare kari ne thai che.',
          hi: 'Bridge ID = priority (16 bit) + MAC (48 bit)। Priority default 32768, step 4096 के — इसलिए `spanning-tree vlan 1 priority 4096`। Tie हो तो lower MAC जीतता है। Root election bridge-id compare करके होता है।',
          en: 'Bridge ID = priority (16 bit) + MAC (48 bit). Priority defaults to 32768 in steps of 4096 — hence `spanning-tree vlan 1 priority 4096`. On a tie, the lower MAC wins. Root election compares bridge IDs.',
        },
      },
      scene: (t) => ({
        nodes: [
          { id: 'sw1', x: 400, y: 100, type: 'switch' as const, label: 'SW1', sub: 'pri 4096', accent: OK, pulse: t > 0.6 },
          { id: 'sw2', x: 240, y: 320, type: 'switch' as const, label: 'SW2', sub: 'pri 32768', accent: CCNA },
          { id: 'sw3', x: 560, y: 320, type: 'switch' as const, label: 'SW3', sub: 'pri 32768', accent: CCNA },
        ],
        links: [
          { id: 'ab', from: 'sw1', to: 'sw2', state: 'up' as const },
          { id: 'ac', from: 'sw1', to: 'sw3', state: 'up' as const },
          { id: 'bc', from: 'sw2', to: 'sw3', state: 'up' as const },
        ],
        packets:
          t < 0.6
            ? [
                { id: 'b1', from: 'sw1', to: 'sw2', t: (t * 2) % 1, color: 'var(--nq-pkt-ctrl)', label: 'BPDU' },
                { id: 'b2', from: 'sw1', to: 'sw3', t: (t * 2) % 1, color: 'var(--nq-pkt-ctrl)', label: 'BPDU' },
                { id: 'b3', from: 'sw2', to: 'sw3', t: (t * 2 + 0.3) % 1, color: 'var(--nq-pkt-ctrl)', label: 'BPDU' },
              ]
            : [],
      }),
      say: (t) =>
        t > 0.6
          ? { nodeId: 'sw1', text: H('હું root છું — મારી priority સૌથી ઓછી', 'मैं root हूँ — मेरी priority सबसे कम', 'I am root — lowest priority') }
          : null,
      aside: () => ({
        title: H('Root election', 'Root election', 'Root election'),
        head: ['Switch', 'Priority', 'Role'],
        rows: [
          ['SW1', '4096', 'Root'],
          ['SW2', '32768', '—'],
          ['SW3', '32768', '—'],
        ],
      }),
    },
    {
      ms: 3200,
      label: H('દરેક switch nu root sudhi no raasto', 'हर switch का root तक रास्ता', "Each switch's path to root"),
      text: {
        beginner: {
          gu: 'Root મળ્યું. હવે દરેક બીજા switch એ પોતાનો **root સુધી પહોંચવા નો સૌથી સસ્તો રસ્તો** પસંદ કરે છે. એ port ને **Root Port** કહે. Cost = port speed પર આધાર: 1Gbps = 4, 100Mbps = 19. એટલે fast link પર root port મોટે ભાગે આવે.',
          hi: 'Root मिल गया। अब हर दूसरा switch अपना **root तक पहुंचने का सबसे सस्ता रास्ता** चुनता है। उस port को **Root Port** कहते हैं। Cost port speed पर निर्भर: 1Gbps = 4, 100Mbps = 19। इसलिए fast link पर root port आता है।',
          en: 'Root is chosen. Now each non-root switch picks its **cheapest path to the root** — that port becomes its **Root Port**. Cost depends on port speed: 1 Gbps = 4, 100 Mbps = 19, so the Root Port usually sits on the fast link.',
        },
        exam: {
          gu: '802.1D path cost: 10M=100, 100M=19, 1G=4, 10G=2. Tie-break: lower sender bridge-ID, પછી lower sender port-ID. દરેક non-root switch પર **exactly ek** root port હોય.',
          hi: '802.1D path cost: 10M=100, 100M=19, 1G=4, 10G=2। Tie-break: lower sender bridge-ID, फिर lower sender port-ID। हर non-root switch पर **exactly एक** root port होता है।',
          en: '802.1D path costs: 10M=100, 100M=19, 1G=4, 10G=2. Tie-breaks: lower sender bridge ID, then lower sender port ID. Each non-root switch has **exactly one** root port.',
        },
      },
      scene: () => ({
        nodes: [
          { id: 'sw1', x: 400, y: 100, type: 'switch' as const, label: 'SW1', sub: 'ROOT', accent: OK, pulse: true },
          { id: 'sw2', x: 240, y: 320, type: 'switch' as const, label: 'SW2', sub: 'RP → SW1', accent: CCNA },
          { id: 'sw3', x: 560, y: 320, type: 'switch' as const, label: 'SW3', sub: 'RP → SW1', accent: CCNA },
        ],
        links: [
          { id: 'ab', from: 'sw1', to: 'sw2', state: 'up' as const, flowing: true, label: 'cost 4' },
          { id: 'ac', from: 'sw1', to: 'sw3', state: 'up' as const, flowing: true, label: 'cost 4' },
          { id: 'bc', from: 'sw2', to: 'sw3', state: 'up' as const, label: 'cost 4' },
        ],
      }),
    },
    {
      ms: 3200,
      label: H('Loop tutyu — SW2↔SW3 block thyu', 'Loop टूटा — SW2↔SW3 block हुआ', 'Loop broken — SW2↔SW3 blocked'),
      text: {
        beginner: {
          gu: 'બે link root સુધી જતી — તે બંને રાખી. પણ SW2↔SW3 વચ્ચેની link loop બનાવતી હતી. એક બાજુ **block** કરો — higher bridge-ID વાળી બાજુ. Block થયેલો port frame **મોકલતો નથી, લેતો નથી**, પણ BPDU સાંભળે. Primary link તૂટે → ~30 second માં backup જાગે.',
          hi: 'दो link root तक जाती हैं — दोनों रखीं। पर SW2↔SW3 की link loop बनाती थी। एक तरफ **block** करो — higher bridge-ID वाली तरफ। Block हुआ port frame **भेजता नहीं, लेता नहीं**, पर BPDU सुनता है। Primary link टूटे → ~30 sec में backup जाग जाए।',
          en: 'Two links reach the root — both are kept. But the SW2↔SW3 link would close a loop. **Block** one side — the one with the higher bridge ID. A blocked port **does not send or receive frames**, but it still listens to BPDUs. If the primary link fails → in ~30 s the backup wakes up.',
        },
        exam: {
          gu: '802.1D states: Blocking → Listening (15s) → Learning (15s) → Forwarding. Convergence slow — એટલે RSTP (802.1w) આવ્યું જે < 1 sec માં converge થાય. PortFast access port ને listening/learning skip કરાવી સીધો forwarding કરે.',
          hi: '802.1D states: Blocking → Listening (15s) → Learning (15s) → Forwarding। Convergence slow — इसलिए RSTP (802.1w) आया जो < 1 sec में converge होता है। PortFast access port को listening/learning skip करवा सीधा forwarding करे।',
          en: '802.1D states: Blocking → Listening (15 s) → Learning (15 s) → Forwarding. Slow convergence — hence RSTP (802.1w) which converges in under a second. PortFast skips listening/learning on an access port and goes straight to forwarding.',
        },
      },
      scene: () => ({
        nodes: [
          { id: 'sw1', x: 400, y: 100, type: 'switch' as const, label: 'SW1', sub: 'ROOT', accent: OK, pulse: true },
          { id: 'sw2', x: 240, y: 320, type: 'switch' as const, label: 'SW2', accent: CCNA },
          { id: 'sw3', x: 560, y: 320, type: 'switch' as const, label: 'SW3', accent: CCNA },
        ],
        links: [
          { id: 'ab', from: 'sw1', to: 'sw2', state: 'up' as const, flowing: true },
          { id: 'ac', from: 'sw1', to: 'sw3', state: 'up' as const, flowing: true },
          { id: 'bc', from: 'sw2', to: 'sw3', state: 'down' as const, label: '✕ BLOCK' },
        ],
      }),
      say: () => ({ nodeId: 'sw3', text: H('હું block — loop તૂટ્યો', 'मैं block — loop टूटा', 'I block — loop is broken') }),
      aside: () => ({
        title: H('Port roles', 'Port roles', 'Port roles'),
        head: ['Switch', 'Port', 'Role'],
        rows: [
          ['SW1', '→ SW2', 'Designated'],
          ['SW1', '→ SW3', 'Designated'],
          ['SW2', '→ SW1', 'Root'],
          ['SW2', '→ SW3', 'Designated'],
          ['SW3', '→ SW1', 'Root'],
          ['SW3', '→ SW2', 'Blocked'],
        ],
      }),
    },
  ],
  takeaway: {
    gu: 'STP = loop prevention + automatic failover. Root election (lowest priority), Root Port (cheapest path to root), બાકી link block. તૂટે તો backup લગભગ 30 sec માં જાગે — ઝડપી જોઈએ તો RSTP.',
    hi: 'STP = loop prevention + automatic failover। Root election (lowest priority), Root Port (cheapest path to root), बाकी link block। टूटे तो backup लगभग 30 sec में जागे — तेज़ चाहिए तो RSTP।',
    en: 'STP = loop prevention + automatic failover. Root election (lowest priority), Root Port (cheapest path to root), extra links blocked. On a failure the backup wakes up in ~30 s — use RSTP if you want faster.',
  },
  check: {
    q: {
      gu: '3 switches ત્રિકોણ મા જોડ્યા. SW1 priority 4096, SW2 ane SW3 32768. Root બન્યા પછી SW2↔SW3 link no shu role hase?',
      hi: '3 switches त्रिकोण में जुड़े। SW1 priority 4096, SW2 और SW3 32768। Root के बाद SW2↔SW3 link का क्या role होगा?',
      en: '3 switches wired as a triangle. SW1 priority 4096, SW2 and SW3 priority 32768. After root election, what happens to the SW2↔SW3 link?',
    },
    options: [
      { gu: 'એક બાજુ block — loop તોડવા', hi: 'एक तरफ block — loop तोड़ने के लिए', en: 'One side goes into blocking — to break the loop' },
      { gu: 'બંને બાજુ forwarding — redundancy', hi: 'दोनों तरफ forwarding — redundancy', en: 'Both sides stay forwarding — for redundancy' },
      { gu: 'બંને બાજુ shutdown', hi: 'दोनों तरफ shutdown', en: 'Both sides shut down' },
    ],
    answer: 0,
    explain: {
      gu: 'બે link SW1 (root) સુધી પહોંચે છે — તે બંને રાખવાની. SW2↔SW3 loop બનાવે, એટલે STP એક બાજુ block કરે. Primary link તૂટે તો block થયેલ port જાગે — ~30 sec માં (802.1D).',
      hi: 'दो link SW1 (root) तक पहुंचती हैं — दोनों रखी जाती हैं। SW2↔SW3 loop बनाती है, इसलिए STP एक तरफ block करता है। Primary link टूटे तो blocked port जागता है — ~30 sec में (802.1D)।',
      en: 'Two links reach SW1 (the root) and both stay forwarding. SW2↔SW3 would close a loop, so STP blocks one side. If a primary link fails, the blocked port wakes up — in ~30 s with 802.1D.',
    },
  },
}

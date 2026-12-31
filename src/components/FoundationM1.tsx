import { useMemo, useState } from 'react'
import { useT } from '../lib/i18n'
import type { Bi } from '../data/courses'
import { Choice, ToolFrame, ToolHead, Verdict } from './ToolFrame'

const H = (gu: string, hi: string | undefined, en: string): Bi => ({ gu, hi, en })
const shuffle = <T,>(a: T[]) => {
  const c = [...a]
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[c[i], c[j]] = [c[j], c[i]]
  }
  return c
}

/* ═══════════════════ b1l1 · put the conversation in order ═══════════════════ */

interface Step {
  id: string
  text: Bi
  why: Bi
}

const STEPS: Step[] = [
  { id: 'cable', text: H('બે કમ્પ્યુટરને વાયરથી જોડો', 'दो कंप्यूटर को तार से जोड़ो', 'Connect the two computers with a cable'), why: H('વાત કરવા પહેલાં રસ્તો જોઈએ — ભલે તાર, ભલે Wi-Fi.', 'बात करने से पहले रास्ता चाहिए — चाहे तार, चाहे Wi-Fi।', 'Before any talking, there must be a road — cable or Wi-Fi.') },
  { id: 'addr', text: H('દરેકને સરનામું આપો', 'हर एक को पता दो', 'Give each one an address'), why: H('સરનામા વગર ખબર ન પડે કે કોણ મોકલે છે ને કોણ લે છે.', 'पतों के बिना पता ही नहीं चलेगा कि कौन भेज रहा है और कौन ले रहा है।', 'Without addresses, nobody knows who is sending and who is receiving.') },
  { id: 'pack', text: H('સંદેશાને પરબીડિયામાં મૂકો', 'संदेश को लिफाफे में डालो', 'Put the message in an envelope'), why: H('"કોના તરફથી" અને "કોને" — એ બંને ઉપર લખવા પડે.', '"किसकी तरफ से" और "किसको" — दोनों ऊपर लिखने पड़ते हैं।', '"From" and "to" must be written on the outside.') },
  { id: 'send', text: H('પરબીડિયું વાયર પર મોકલો', 'लिफाफा तार पर भेजो', 'Send the envelope down the wire'), why: H('વાયરમાં ડેટા 0 અને 1 ના signal તરીકે ચાલે.', 'तार में डेटा 0 और 1 के signal की तरह चलता है।', 'Data travels as 0 and 1 signals on the wire.') },
  { id: 'recv', text: H('સામેનું કમ્પ્યુટર ખોલીને વાંચે', 'सामने वाला कंप्यूटर खोलकर पढ़े', 'The other computer opens and reads it'), why: H('પરબીડિયું ઉતારે, સંદેશો મળે. વાત પૂરી.', 'लिफाफा उतारता है, संदेश मिल जाता है। बात खत्म।', 'It peels off the envelope, reads the message. Conversation done.') },
]

const C0 = {
  title: H('વાતચીતના પગલાં ગોઠવો', 'बातचीत के कदम सही क्रम में रखो', 'Put the conversation in order'),
  lead: H('બે કમ્પ્યુટર વાત કરવા માગે છે. **પગલાં ગોઠવો** — પહેલું શું, પછી શું. ખોટા ક્રમે મૂકો તો કહીશ કે પહેલાં શું થવું જોઈએ.', 'दो computer बात करना चाहते हैं। **कदम सही क्रम में रखो** — पहले क्या, फिर क्या। गलत क्रम में रखोगे तो बताऊँगा कि पहले क्या होना चाहिए।', 'Two computers want to talk. **Put the steps in order** — what comes first, what comes next. Place one out of order and it will tell you what needs to happen before it.'),
  placed: H('ગોઠવાયેલાં', 'रखे गए', 'placed'),
  done: H('બધાં પગલાં સાચા ક્રમમાં.', 'सारे कदम सही क्रम में हैं।', 'All steps are in the right order.'),
  notYet: H('પહેલાં આ થવું જોઈએ', 'पहले यह होना चाहिए', 'this needs to happen first'),
}

export function ConversationOrder() {
  const t = useT()
  const [seed, setSeed] = useState(0)
  const pool = useMemo(() => shuffle(STEPS), [seed])
  const [order, setOrder] = useState<string[]>([])
  const [said, setSaid] = useState<{ step: Step; right: boolean } | null>(null)

  const nextIdx = order.length
  const remaining = pool.filter((s) => !order.includes(s.id))
  const allDone = order.length === STEPS.length

  const pick = (s: Step) => {
    const correct = s.id === STEPS[nextIdx].id
    setSaid({ step: s, right: correct })
    if (correct) setOrder((o) => [...o, s.id])
  }

  return (
    <ToolFrame
      title={C0.title}
      lead={C0.lead}
      onReset={() => {
        setSeed((n) => n + 1)
        setOrder([])
        setSaid(null)
      }}
      status={
        allDone ? (
          <span className="text-sm font-semibold" style={{ color: 'var(--nq-ok)' }}>
            ✓ {t(C0.done)}
          </span>
        ) : (
          <span className="nq-mono text-[12px] text-[var(--nq-text-mute)]">
            {order.length} / {STEPS.length} {t(C0.placed)}
          </span>
        )
      }
    >
      {order.length > 0 && (
        <div className="mb-4 space-y-1">
          {order.map((id, i) => {
            const s = STEPS.find((x) => x.id === id)!
            return (
              <div key={id} className="flex items-baseline gap-2 rounded-lg px-3 py-1.5" style={{ background: 'color-mix(in srgb, var(--nq-ok) 8%, transparent)' }}>
                <span className="nq-mono shrink-0 text-xs font-bold" style={{ color: 'var(--nq-ok)' }}>{i + 1}</span>
                <span className="text-sm text-[var(--nq-text)]">{t(s.text)}</span>
              </div>
            )
          })}
        </div>
      )}

      {said && (
        <div className="mb-3">
          <Verdict tone={said.right ? 'ok' : 'miss'}>
            {said.right
              ? t(said.step.why)
              : `${t(C0.notYet)}: ${t(STEPS[nextIdx].text)}`}
          </Verdict>
        </div>
      )}

      {!allDone && (
        <div className="flex flex-wrap gap-1.5">
          {remaining.map((s) => (
            <Choice key={s.id} onClick={() => pick(s)}>
              <span className="text-sm font-semibold text-[var(--nq-text)]">{t(s.text)}</span>
            </Choice>
          ))}
        </div>
      )}
    </ToolFrame>
  )
}

/* ═══════════════════ b1l2 · the cable chooser ═══════════════════ */

interface Cable {
  id: string
  name: Bi
  reachM: number
  carriesPower: boolean
  noiseProof: boolean
  cost: Bi
  colour: string
}

const CABLES: Cable[] = [
  { id: 'cat5e', name: H('Cat5e તાંબુ', 'Cat5e तांबा', 'Cat5e copper'), reachM: 100, carriesPower: true, noiseProof: false, cost: H('સસ્તું', 'सबसे सस्ता', 'cheapest'), colour: 'var(--nq-beginner)' },
  { id: 'cat6a', name: H('Cat6a તાંબુ', 'Cat6a तांबा', 'Cat6a copper'), reachM: 100, carriesPower: true, noiseProof: false, cost: H('સસ્તું', 'सबसे सस्ता', 'cheap'), colour: 'var(--nq-ccna)' },
  { id: 'mmf', name: H('Multimode fibre', 'Multimode fibre', 'Multimode fibre'), reachM: 400, carriesPower: false, noiseProof: true, cost: H('મોંઘું', 'महंगा', 'pricier'), colour: 'var(--nq-warn)' },
  { id: 'smf', name: H('Singlemode fibre', 'Singlemode fibre', 'Singlemode fibre'), reachM: 10000, carriesPower: false, noiseProof: true, cost: H('સૌથી મોંઘું', 'सबसे महंगा', 'priciest'), colour: 'var(--nq-ccnp)' },
]

const STOPS = [5, 30, 90, 100, 150, 400, 2000, 10000]
const metres = (m: number) => (m >= 1000 ? `${m / 1000} km` : `${m} m`)

const C1 = {
  title: H('કયો કેબલ ચાલશે?', 'कौन सा cable चलेगा?', 'Which cable will do?'),
  lead: H('અંતર ખસેડો અને જરૂરિયાત ટિક કરો. જે કેબલ **ન** ચાલે એ કારણ સાથે બહાર થઈ જશે.', 'दूरी बदलो और ज़रूरत tick करो। जो cable **नहीं** चलेगा वह कारण के साथ बाहर हो जाएगा।', 'Move the distance and tick what you need. Any cable that **will not** do drops out, with the reason.'),
  dist: H('અંતર', 'दूरी', 'Distance'),
  needs: H('જરૂરિયાત', 'जरूरत', 'What you need'),
  power: H('કેબલમાં વીજળી પણ (PoE)', 'Cable में बिजली भी (PoE)', 'Power down the cable too (PoE)'),
  noise: H('મશીનોનો વીજ-ઘોંઘાટ છે', 'मशीनों का विद्युत शोर है', 'There is electrical noise around'),
  tooFar: H('આટલે દૂર પહોંચે નહીં', 'इतनी दूर नहीं पहुंचता', 'does not reach that far'),
  noPower: H('કાચમાં વીજળી ન જાય', 'कांच में बिजली नहीं जाती', 'glass carries no power'),
  noisy: H('તાંબુ ઘોંઘાટ પકડે', 'तांबा शोर पकड़ लेता है', 'copper picks up noise'),
  works: H('ચાલશે', 'चलेगा', 'will work'),
  none: H('આ બધી શરતો સાથે એકેય કેબલ નથી. કોઈ એક શરત છોડવી પડશે — સામાન્ય રીતે PoE, કારણ કે દૂરના ઉપકરણ માટે ત્યાં જ અલગ વીજળી આપવી પડે.', 'इन सब शर्तों के साथ कोई cable नहीं है। किसी एक शर्त को छोड़ना पड़ेगा — आमतौर पर PoE, क्योंकि दूर के डिवाइस के लिए वहीं अलग बिजली देनी ही पड़ती है।', 'No cable meets all of those at once. One condition has to go — usually PoE, because a device that far away needs its own power anyway.'),
  cheapest: H('સૌથી સસ્તો જે ચાલે', 'सबसे सस्ता जो चलेगा', 'the cheapest one that works'),
}

export function CableChooser() {
  const t = useT()
  const [i, setI] = useState(2)
  const [poe, setPoe] = useState(false)
  const [noise, setNoise] = useState(false)
  const dist = STOPS[i]

  const judged = CABLES.map((c) => {
    const reasons: Bi[] = []
    if (dist > c.reachM) reasons.push(C1.tooFar)
    if (poe && !c.carriesPower) reasons.push(C1.noPower)
    if (noise && !c.noiseProof) reasons.push(C1.noisy)
    return { c, reasons }
  })
  const ok = judged.filter((j) => !j.reasons.length)

  return (
    <ToolFrame
      title={C1.title}
      lead={C1.lead}
      onReset={() => {
        setI(2)
        setPoe(false)
        setNoise(false)
      }}
      status={
        ok.length ? (
          <span className="text-sm font-semibold" style={{ color: 'var(--nq-ok)' }}>
            ✓ {ok.length} {t(C1.works)} — {t(C1.cheapest)}: {t(ok[0].c.name)}
          </span>
        ) : (
          <span className="text-sm font-semibold" style={{ color: 'var(--nq-warn)' }}>
            ✕ 0 {t(C1.works)}
          </span>
        )
      }
    >
      <div className="grid gap-5 sm:grid-cols-[1fr_1fr]">
        <div>
          <ToolHead>{t(C1.dist)}</ToolHead>
          <p className="nq-mono mt-2 text-2xl font-bold text-[var(--nq-text)]">{metres(dist)}</p>
          <input
            type="range"
            min={0}
            max={STOPS.length - 1}
            value={i}
            onChange={(e) => setI(Number(e.target.value))}
            className="nq-focus mt-2 w-full accent-[var(--nq-accent)]"
            aria-label={t(C1.dist)}
          />
          <div className="mt-1 flex justify-between">
            <span className="nq-mono text-[10px] text-[var(--nq-text-mute)]">{metres(STOPS[0])}</span>
            <span className="nq-mono text-[10px] text-[var(--nq-text-mute)]">
              {metres(STOPS[STOPS.length - 1])}
            </span>
          </div>

          <div className="mt-4">
            <ToolHead>{t(C1.needs)}</ToolHead>
            <label className="mt-2 flex cursor-pointer items-center gap-2 text-sm text-[var(--nq-text-dim)]">
              <input type="checkbox" checked={poe} onChange={(e) => setPoe(e.target.checked)} className="nq-focus accent-[var(--nq-accent)]" />
              {t(C1.power)}
            </label>
            <label className="mt-1.5 flex cursor-pointer items-center gap-2 text-sm text-[var(--nq-text-dim)]">
              <input type="checkbox" checked={noise} onChange={(e) => setNoise(e.target.checked)} className="nq-focus accent-[var(--nq-accent)]" />
              {t(C1.noise)}
            </label>
          </div>
        </div>

        <div className="space-y-1.5">
          {judged.map(({ c, reasons }) => (
            <div
              key={c.id}
              className="rounded-lg border px-3 py-2.5 transition"
              style={{
                borderColor: reasons.length ? 'var(--nq-border)' : 'var(--nq-ok)',
                background: reasons.length ? 'transparent' : 'color-mix(in srgb, var(--nq-ok) 9%, transparent)',
                opacity: reasons.length ? 0.55 : 1,
              }}
            >
              <div className="flex items-baseline gap-2">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: c.colour }} />
                <span className="text-sm font-semibold text-[var(--nq-text)]">{t(c.name)}</span>
                <span className="nq-mono ml-auto text-[11px] text-[var(--nq-text-mute)]">
                  {metres(c.reachM)} · {t(c.cost)}
                </span>
              </div>
              <p className="mt-1 text-[11.5px]" style={{ color: reasons.length ? 'var(--nq-warn)' : 'var(--nq-ok)' }}>
                {reasons.length ? reasons.map((r) => t(r)).join(' · ') : `✓ ${t(C1.works)}`}
              </p>
            </div>
          ))}
          {!ok.length && <Verdict tone="info">{t(C1.none)}</Verdict>}
        </div>
      </div>
    </ToolFrame>
  )
}

/* ═══════════════════ b1l3 · LAN, WAN or the internet ═══════════════════ */

type Zone = 'lan' | 'wan' | 'both'

interface Thing {
  id: string
  name: Bi
  zone: Zone
  why: Bi
}

const THINGS: Thing[] = [
  { id: 'laptop', name: H('તમારો લેપટોપ', 'तुम्हारा laptop', 'Your laptop'), zone: 'lan', why: H('ઘરના એ જ નેટવર્કમાં', 'घर के उसी network में', 'on the one network in your home') },
  { id: 'printer', name: H('ઘરનું printer', 'घर का printer', 'The printer at home'), zone: 'lan', why: H('એ જ ઓરડાનું — બહાર કોઈ એને જોતું નથી', 'उसी कमरे में — बाहर कोई उसे नहीं देखता', 'in the same room; nobody outside can see it') },
  { id: 'router', name: H('ઘરનું Wi-Fi router', 'घर का Wi-Fi router', 'Your home Wi-Fi router'), zone: 'both', why: H('એક પગ LAN માં, એક WAN માં — એટલે જ એને gateway કહે છે', 'एक पैर LAN में, एक WAN में — इसीलिए उसे gateway कहते हैं', 'one foot in the LAN, one in the WAN — which is why it is the gateway') },
  { id: 'isp', name: H('ISP ની લાઇન', 'ISP की लाइन', 'The line from your ISP'), zone: 'wan', why: H('તમારા ઘરની બહાર, શહેર પાર', 'तुम्हारे घर के बाहर, शहर पार', 'outside your house, across the city') },
  { id: 'google', name: H('Google નો server', 'Google का server', 'A Google server'), zone: 'wan', why: H('બીજા દેશમાં — તમારા LAN સાથે કોઈ સંબંધ નથી', 'दूसरे देश में — तुम्हारे LAN से कोई सरोकार नहीं', 'in another country, nothing to do with your LAN') },
  { id: 'phone', name: H('ઘરના Wi-Fi પરનો મોબાઇલ', 'घर के Wi-Fi पर मोबाइल', 'Your phone on the home Wi-Fi'), zone: 'lan', why: H('Wi-Fi એ પણ LAN જ છે — તાર નથી, એટલું જ', 'Wi-Fi भी LAN ही है — बस तार नहीं है', 'Wi-Fi is still a LAN; it just has no cable') },
]

const ZONES: { id: Zone; label: Bi; note: Bi }[] = [
  { id: 'lan', label: H('LAN', 'LAN', 'LAN'), note: H('એક જગ્યા', 'एक जगह', 'one place') },
  { id: 'both', label: H('બંનેમાં', 'दोनों में', 'In both'), note: H('સરહદ પર', 'सीमा पर', 'on the border') },
  { id: 'wan', label: H('WAN / Internet', 'WAN / Internet', 'WAN / internet'), note: H('જગ્યાઓ વચ્ચે', 'जगहों के बीच', 'between places') },
]

const C2 = {
  title: H('કયા વર્તુળમાં?', 'किस गोले में?', 'Which circle does it belong in?'),
  lead: H('દરેક વસ્તુ એના વર્તુળમાં મૂકો. એક વસ્તુ **બંનેમાં** આવે — જોઈએ કે તમે એ પકડો છો કે નહીં.', 'हर चीज़ उसके circle में रखो। एक चीज़ **दोनों में** आती है — देखें कि पकड़ते हो या नहीं।', 'Put each thing in its circle. One of them belongs in **both** — see whether you catch it.'),
  left: H('મૂકવાનું બાકી', 'रखना बाकी है', 'Still to place'),
  done: H('બધું ગોઠવાઈ ગયું.', 'सब लग गए।', 'Everything placed.'),
}

export function ZoneSorter() {
  const t = useT()
  const [seed, setSeed] = useState(0)
  const [placed, setPlaced] = useState<Record<string, Zone>>({})
  const [picked, setPicked] = useState<Thing | null>(null)
  const [said, setSaid] = useState<{ thing: Thing; right: boolean } | null>(null)
  const pool = useMemo(() => shuffle(THINGS), [seed])

  const left = pool.filter((x) => !placed[x.id])
  const put = (z: Zone) => {
    if (!picked) return
    const right = picked.zone === z
    setSaid({ thing: picked, right })
    if (right) setPlaced((p) => ({ ...p, [picked.id]: z }))
    setPicked(null)
  }

  return (
    <ToolFrame
      title={C2.title}
      lead={C2.lead}
      onReset={() => {
        setSeed((s) => s + 1)
        setPlaced({})
        setPicked(null)
        setSaid(null)
      }}
      status={
        left.length ? (
          <span className="nq-mono text-[12px] text-[var(--nq-text-mute)]">
            {left.length} {t(C2.left)}
          </span>
        ) : (
          <span className="text-sm font-semibold" style={{ color: 'var(--nq-ok)' }}>
            ✓ {t(C2.done)}
          </span>
        )
      }
    >
      {said && (
        <div className="mb-3">
          <Verdict tone={said.right ? 'ok' : 'miss'}>
            <strong>{t(said.thing.name)}</strong> — {t(said.thing.why)}
          </Verdict>
        </div>
      )}

      <div className="flex flex-wrap gap-1.5">
        {left.map((x) => (
          <Choice key={x.id} on={picked?.id === x.id} onClick={() => setPicked(x)}>
            <span className="text-sm font-semibold text-[var(--nq-text)]">{t(x.name)}</span>
          </Choice>
        ))}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {ZONES.map((z) => {
          const mine = THINGS.filter((x) => placed[x.id] === z.id)
          return (
            <button
              key={z.id}
              onClick={() => put(z.id)}
              disabled={!picked}
              className="nq-focus min-h-[9rem] rounded-xl border-2 border-dashed p-3 text-left transition disabled:cursor-default"
              style={{
                borderColor: picked ? 'var(--nq-accent)' : 'var(--nq-border-2)',
                background: picked ? 'color-mix(in srgb, var(--nq-accent) 5%, transparent)' : 'transparent',
              }}
            >
              <span className="block text-sm font-bold text-[var(--nq-text)]">{t(z.label)}</span>
              <span className="block text-[11px] text-[var(--nq-text-mute)]">{t(z.note)}</span>
              <div className="mt-2 space-y-1">
                {mine.map((x) => (
                  <span key={x.id} className="block text-[11.5px]" style={{ color: 'var(--nq-ok)' }}>
                    ✓ {t(x.name)}
                  </span>
                ))}
              </div>
            </button>
          )
        })}
      </div>
    </ToolFrame>
  )
}

/* ═══════════════════ b1l4 · who is the client, who the server ═══════════════════ */

type Role = 'client' | 'server' | 'both'

interface Scene {
  id: string
  text: Bi
  about: Bi
  role: Role
  why: Bi
}

const SCENES: Scene[] = [
  { id: 'yt', text: H('તમે YouTube પર વિડિયો જુઓ છો.', 'तुम YouTube पर वीडियो देख रहे हो।', 'You are watching a video on YouTube.'), about: H('તમારો લેપટોપ', 'तुम्हारा laptop', 'your laptop'), role: 'client', why: H('એ માગે છે, આપતું નથી.', 'वह मांग रहा है, दे नहीं रहा।', 'it is asking, not giving.') },
  { id: 'print', text: H('તમે printer પર file મોકલો છો.', 'तुम printer पर file भेजते हो।', 'You send a file to the printer.'), about: H('Printer', 'Printer', 'the printer'), role: 'server', why: H('એ વિનંતી સાંભળીને સેવા આપે છે — ભલે એ નાનું હોય.', 'वह अनुरोध सुनकर सेवा देता है — भले छोटा हो।', 'it listens for requests and provides a service, however small it is.') },
  { id: 'drop', text: H('બે મોબાઇલ વચ્ચે સીધી file મોકલાય છે.', 'दो मोबाइल के बीच सीधे file भेजी जाती है।', 'Two phones send a file directly to each other.'), about: H('દરેક મોબાઇલ', 'हर मोबाइल', 'each phone'), role: 'both', why: H('એક માગે, બીજો આપે — અને પછી ઊલટું. ભૂમિકા છે, મશીન નહીં.', 'एक मांगता है, दूसरा देता है — और फिर उल्टा। यह भूमिका है, मशीन नहीं।', 'one asks, the other gives — and then the other way round. It is a role, not a machine.') },
  { id: 'site', text: H('કોઈ તમારી બનાવેલી website ખોલે છે.', 'कोई तुम्हारी बनाई website खोलता है।', 'Somebody opens the website you built.'), about: H('તમારો computer', 'तुम्हारा computer', 'your computer'), role: 'server', why: H('આ વખતે તમે આપનાર છો. એ જ મશીન, જુદી ભૂમિકા.', 'इस बार तुम देने वाले हो। वही मशीन, अलग भूमिका।', 'this time you are the one giving. Same machine, different role.') },
  { id: 'dns', text: H('તમારો લેપટોપ DNS ને પૂછે છે "google.com ક્યાં છે?"', 'तुम्हारा laptop DNS से पूछता है "google.com कहां है?"', 'Your laptop asks DNS "where is google.com?"'), about: H('તમારો લેપટોપ', 'तुम्हारा laptop', 'your laptop'), role: 'client', why: H('DNS server સામે પણ તમે client જ છો.', 'DNS server के सामने भी तुम client ही हो।', 'even towards the DNS server you are the client.') },
]

const ROLES: { id: Role; label: Bi }[] = [
  { id: 'client', label: H('Client — માગે છે', 'Client — मांगता है', 'Client — it asks') },
  { id: 'server', label: H('Server — આપે છે', 'Server — देता है', 'Server — it gives') },
  { id: 'both', label: H('બંને', 'दोनों', 'Both') },
]

const C3 = {
  title: H('કોણ માગે છે, કોણ આપે છે?', 'कौन मांग रहा है, कौन दे रहा है?', 'Who is asking, who is giving?'),
  lead: H('દરેક દૃશ્યમાં કહો કે **જેની વાત છે** એ client છે કે server. એક દૃશ્ય બંને છે.', 'हर scene में बताओ कि **जिसकी बात है** वह client है या server। एक scene दोनों है।', 'In each scene, say whether **the thing named** is a client or a server. One of them is both.'),
  of: H('જેની વાત છે', 'जिसकी बात है', 'the one in question'),
  score: H('સાચાં', 'सही', 'right'),
  done: H('બધાં પૂરાં.', 'सब पूरे।', 'All done.'),
}

export function ClientServer() {
  const t = useT()
  const [n, setN] = useState(0)
  const [hits, setHits] = useState(0)
  const [said, setSaid] = useState<{ right: boolean; why: Bi } | null>(null)
  const s = SCENES[n]

  const answer = (r: Role) => {
    if (said) return
    const right = r === s.role
    setSaid({ right, why: s.why })
    if (right) setHits((h) => h + 1)
  }

  const next = () => {
    setSaid(null)
    setN((x) => x + 1)
  }

  const over = n >= SCENES.length

  return (
    <ToolFrame
      title={C3.title}
      lead={C3.lead}
      onReset={() => {
        setN(0)
        setHits(0)
        setSaid(null)
      }}
      status={
        <span className="nq-mono text-[12px] text-[var(--nq-text-mute)]">
          {hits} / {SCENES.length} {t(C3.score)}
        </span>
      }
    >
      {over ? (
        <p className="text-sm font-semibold" style={{ color: 'var(--nq-ok)' }}>
          ✓ {t(C3.done)}
        </p>
      ) : (
        <>
          <p className="nq-prose text-[1.0625rem] leading-[1.7] text-[var(--nq-text)]">{t(s.text)}</p>
          <p className="mt-1 text-[12px] text-[var(--nq-text-mute)]">
            {t(C3.of)}: <strong className="text-[var(--nq-text-dim)]">{t(s.about)}</strong>
          </p>

          <div className="mt-4 grid gap-1.5 sm:grid-cols-3">
            {ROLES.map((r) => (
              <Choice
                key={r.id}
                disabled={!!said}
                done={!!said && r.id === s.role}
                onClick={() => answer(r.id)}
                className="text-center"
              >
                <span className="block text-sm font-semibold text-[var(--nq-text)]">{t(r.label)}</span>
              </Choice>
            ))}
          </div>

          {said && (
            <div className="mt-3 space-y-3">
              <Verdict tone={said.right ? 'ok' : 'miss'}>{t(said.why)}</Verdict>
              <button
                onClick={next}
                className="nq-focus rounded-lg px-4 py-2 text-sm font-semibold"
                style={{ background: 'var(--nq-accent)', color: 'var(--nq-on-accent)' }}
              >
                {n + 1 < SCENES.length ? '→' : '✓'}
              </button>
            </div>
          )}
        </>
      )}
    </ToolFrame>
  )
}

/* ═══════════════════ b1l5 · match the device to its job ═══════════════════ */

interface Cast {
  id: string
  device: Bi
  job: Bi
}

const CAST: Cast[] = [
  { id: 'switch', device: H('Switch', 'Switch', 'Switch'), job: H('એક જ જગ્યાનાં ઉપકરણોને જોડે', 'एक ही जगह के डिवाइसों को जोड़ता है', 'joins up the devices in one place') },
  { id: 'router', device: H('Router', 'Router', 'Router'), job: H('બીજા નેટવર્ક સુધીનો રસ્તો શોધે', 'दूसरे network तक का रास्ता ढूंढता है', 'finds the way to another network') },
  { id: 'firewall', device: H('Firewall', 'Firewall', 'Firewall'), job: H('નક્કી કરે કે શું પસાર થવા દેવું', 'तय करता है कि क्या पार होने देना है', 'decides what is allowed through') },
  { id: 'ap', device: H('Access point', 'Access point', 'Access point'), job: H('રેડિયો તરંગને તારમાં બદલે', 'रेडियो तरंगों को तार में बदलता है', 'turns radio waves into cable') },
  { id: 'server', device: H('Server', 'Server', 'Server'), job: H('વિનંતી સાંભળીને સેવા આપે', 'अनुरोध सुनकर सेवा देता है', 'listens for requests and serves them') },
  { id: 'modem', device: H('Modem', 'Modem', 'Modem'), job: H('ISP ની લાઇનને નેટવર્કમાં બદલે', 'ISP की लाइन को network में बदलता है', 'turns the ISP’s line into a network') },
]

const C4 = {
  title: H('કોનું કયું કામ?', 'किसका कौन सा काम?', 'Whose job is which?'),
  lead: H('ઉપકરણ પસંદ કરો, પછી એનું કામ. ખોટું જોડો તો કહીશ કે એ કામ **ખરેખર કોનું** છે.', 'Device चुनो, फिर उसका काम। गलत जोड़ोगे तो बताऊँगा कि वह काम **असल में किसका** है।', 'Pick a device, then its job. Join the wrong pair and it will tell you **whose job that really is**.'),
  devices: H('ઉપકરણ', 'डिवाइस', 'Devices'),
  jobs: H('કામ', 'काम', 'Jobs'),
  score: H('મળ્યાં', 'सब मिल गए।', 'matched'),
  done: H('બધાં મળી ગયાં.', 'सेवा', 'All matched.'),
  actually: H('એ કામ ખરેખર આનું છે', 'यह काम असल में इसका है', 'that job really belongs to'),
}

export function DeviceCast() {
  const t = useT()
  const [seed, setSeed] = useState(0)
  const [picked, setPicked] = useState<Cast | null>(null)
  const [solved, setSolved] = useState<string[]>([])
  const [miss, setMiss] = useState<{ chose: Cast; actual: Cast } | null>(null)

  const devices = useMemo(() => shuffle(CAST), [seed])
  const jobs = useMemo(() => shuffle(CAST), [seed])

  const tapDevice = (c: Cast) => {
    setPicked(c)
    setMiss(null)
  }
  const tapJob = (c: Cast) => {
    if (!picked) return
    if (c.id === picked.id) {
      setSolved((s) => [...s, c.id])
      setMiss(null)
    } else {
      setMiss({ chose: picked, actual: c })
    }
    setPicked(null)
  }

  const allDone = solved.length === CAST.length

  return (
    <ToolFrame
      title={C4.title}
      lead={C4.lead}
      onReset={() => {
        setSeed((s) => s + 1)
        setPicked(null)
        setSolved([])
        setMiss(null)
      }}
      status={
        allDone ? (
          <span className="text-sm font-semibold" style={{ color: 'var(--nq-ok)' }}>
            ✓ {t(C4.done)}
          </span>
        ) : (
          <span className="nq-mono text-[12px] text-[var(--nq-text-mute)]">
            {solved.length} / {CAST.length} {t(C4.score)}
          </span>
        )
      }
    >
      {miss && (
        <div className="mb-3">
          <Verdict tone="miss">
            {t(C4.actually)} <strong>{t(miss.actual.device)}</strong>.
          </Verdict>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <ToolHead>{t(C4.devices)}</ToolHead>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {devices.map((c) => {
              const done = solved.includes(c.id)
              return (
                <Choice
                  key={c.id}
                  on={picked?.id === c.id}
                  done={done}
                  disabled={done}
                  onClick={() => tapDevice(c)}
                  className="text-center"
                >
                  <span className="block text-sm font-semibold text-[var(--nq-text)]">
                    {done && '✓ '}
                    {t(c.device)}
                  </span>
                </Choice>
              )
            })}
          </div>
        </div>

        <div>
          <ToolHead>{t(C4.jobs)}</ToolHead>
          <div className="mt-2 space-y-1.5">
            {jobs.map((c) => {
              const done = solved.includes(c.id)
              return (
                <Choice
                  key={c.id}
                  done={done}
                  disabled={done || !picked}
                  onClick={() => tapJob(c)}
                  className="block w-full"
                >
                  <span className="block text-[12.5px] text-[var(--nq-text-dim)]">
                    {done && '✓ '}
                    {t(c.job)}
                  </span>
                </Choice>
              )
            })}
          </div>
        </div>
      </div>
    </ToolFrame>
  )
}

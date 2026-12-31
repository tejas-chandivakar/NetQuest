/**
 * Minimal STP (802.1D) root bridge election + blocked port selection.
 *
 * The real protocol runs BPDUs on timers; here we just compute the final
 * blocking decision from a static switch graph, which is all the lesson
 * animation and the `n2l5` check need.
 */

export interface StpSwitch {
  id: string
  /** Lower is better. Priority + MAC in real STP; one number here. */
  priority: number
}

export interface StpLink {
  id: string
  a: string
  b: string
  /** 10M=100, 100M=19, 1G=4, 10G=2 (cumulative cost up the tree). */
  cost: number
}

export interface StpPort {
  switchId: string
  linkId: string
  role: 'root' | 'designated' | 'blocked'
}

export interface StpResult {
  rootId: string
  ports: StpPort[]
  /** blocked link ids — redundant links the tree kept out */
  blockedLinks: string[]
}

/**
 * Pick the lowest-priority switch as root. Build a shortest-path tree by cost.
 * On every link: one side is root port (closer to root), one is designated;
 * if removing a link still leaves the other side reachable, that link's far
 * end becomes a blocked port — that is the loop-breaking cut.
 */
export function electStp(switches: StpSwitch[], links: StpLink[]): StpResult {
  if (switches.length === 0) return { rootId: '', ports: [], blockedLinks: [] }

  const root = [...switches].sort((a, b) => a.priority - b.priority || a.id.localeCompare(b.id))[0]

  const adj = new Map<string, { to: string; link: StpLink }[]>()
  for (const s of switches) adj.set(s.id, [])
  for (const l of links) {
    adj.get(l.a)?.push({ to: l.b, link: l })
    adj.get(l.b)?.push({ to: l.a, link: l })
  }

  // Dijkstra from root
  const dist = new Map<string, number>()
  const parentLink = new Map<string, string>()
  for (const s of switches) dist.set(s.id, Infinity)
  dist.set(root.id, 0)
  const q = new Set(switches.map((s) => s.id))
  while (q.size) {
    let u: string | null = null
    let best = Infinity
    for (const id of q) {
      const d = dist.get(id)!
      if (d < best) {
        best = d
        u = id
      }
    }
    if (u === null) break
    q.delete(u)
    for (const { to, link } of adj.get(u) ?? []) {
      const nd = best + link.cost
      if (nd < dist.get(to)!) {
        dist.set(to, nd)
        parentLink.set(to, link.id)
      }
    }
  }

  const ports: StpPort[] = []
  const blockedLinks: string[] = []

  for (const l of links) {
    const rootPortOfA = parentLink.get(l.a) === l.id
    const rootPortOfB = parentLink.get(l.b) === l.id
    if (rootPortOfA) {
      ports.push({ switchId: l.a, linkId: l.id, role: 'root' })
      ports.push({ switchId: l.b, linkId: l.id, role: 'designated' })
    } else if (rootPortOfB) {
      ports.push({ switchId: l.b, linkId: l.id, role: 'root' })
      ports.push({ switchId: l.a, linkId: l.id, role: 'designated' })
    } else {
      // Neither endpoint uses this link to reach root → one side must block
      // to avoid a loop. Block the side with higher bridge id (tie-break).
      const sa = switches.find((s) => s.id === l.a)!
      const sb = switches.find((s) => s.id === l.b)!
      const blockOnA = sa.priority > sb.priority || (sa.priority === sb.priority && sa.id > sb.id)
      ports.push({ switchId: blockOnA ? l.a : l.b, linkId: l.id, role: 'blocked' })
      ports.push({ switchId: blockOnA ? l.b : l.a, linkId: l.id, role: 'designated' })
      blockedLinks.push(l.id)
    }
  }

  return { rootId: root.id, ports, blockedLinks }
}

/** Default 802.1D path cost from port speed in Mbps. */
export function stpCost(speedMbps: number): number {
  if (speedMbps >= 10000) return 2
  if (speedMbps >= 1000) return 4
  if (speedMbps >= 100) return 19
  return 100
}

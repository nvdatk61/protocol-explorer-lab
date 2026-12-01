import { type Packet, type Protocol } from './data'
import { SCENES, deviceFor, type Scene } from './scenes'

type Pt = { x: number; y: number }

const VW = 810
const VH = 600
const CORE = ['client', 'router', 'net']

function pathKeys(s: Scene, from: string, to: string): string[] {
  const prev: Record<string, string | null> = { [from]: null }
  const q = [from]
  while (q.length) {
    const cur = q.shift()!
    if (cur === to) break
    for (const [a, b] of s.links) {
      const nx = a === cur ? b : b === cur ? a : null
      if (nx && !(nx in prev)) {
        prev[nx] = cur
        q.push(nx)
      }
    }
  }
  const path: string[] = []
  let c: string | null = Object.hasOwn(prev, to) ? to : null
  while (c) {
    path.unshift(c)
    c = prev[c]
  }
  return path.length ? path : [from, to]
}

// Index of the first packet that touches (or is routed through) each device,
// so devices can appear as the conversation reaches them.
function firstTouch(s: Scene, proto: Protocol): Record<string, number> {
  const out: Record<string, number> = {}
  proto.packets.forEach((k, i) => {
    const a = deviceFor(s, k.src)
    const b = deviceFor(s, k.dst)
    if (!a || !b) return
    for (const id of pathKeys(s, a, b)) if (!(id in out)) out[id] = i
  })
  return out
}

// ---- original isometric artwork, drawn from primitives -------------------
const KX = 0.866
const KY = 0.5
type V3 = [number, number, number]
const P = ([x, y, z]: V3) => `${((x - y) * KX).toFixed(1)},${((x + y) * KY - z).toFixed(1)}`
const poly = (pts: V3[]) => pts.map(P).join(' ')

interface BoxOpts {
  w: number
  d: number
  h: number
  ox?: number
  oy?: number
  oz?: number
}

// An axis-aligned box: top, left (+y) and right (+x) faces are the visible ones.
function Box({ w, d, h, ox = 0, oy = 0, oz = 0 }: BoxOpts) {
  const x0 = ox - w / 2
  const x1 = ox + w / 2
  const y0 = oy - d / 2
  const y1 = oy + d / 2
  const z0 = oz
  const z1 = oz + h
  return (
    <g className="iso-box">
      <polygon className="f-l" points={poly([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]])} />
      <polygon className="f-r" points={poly([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]])} />
      <polygon className="f-top" points={poly([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]])} />
    </g>
  )
}

// Rectangle lying on the left (+y) face of a box, in box-local x / z.
function LeftRect({ x0, x1, y, z0, z1, cls }: { x0: number; x1: number; y: number; z0: number; z1: number; cls: string }) {
  return <polygon className={cls} points={poly([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]])} />
}
function RightRect({ x, y0, y1, z0, z1, cls }: { x: number; y0: number; y1: number; z0: number; z1: number; cls: string }) {
  return <polygon className={cls} points={poly([[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]])} />
}

function Ground({ w, d }: { w: number; d: number }) {
  const m = 10
  return <polygon className="ground" points={poly([[-w / 2 - m, -d / 2 - m, 0], [w / 2 + m, -d / 2 - m, 0], [w / 2 + m + 14, d / 2 + m + 14, 0], [-w / 2 - m, d / 2 + m, 0]])} />
}

function Icon({ kind }: { kind: string }) {
  switch (kind) {
    case 'laptop':
      return (
        <g className="iso">
          <Ground w={64} d={50} />
          <Box w={66} d={46} h={4} />
          <LeftRect x0={-22} x1={14} y={23} z0={0.5} z1={3.5} cls="f-key" />
          <Box w={66} d={4} h={46} ox={0} oy={-23} oz={4} />
          <LeftRect x0={-30} x1={30} y={-21} z0={9} z1={46} cls="f-screen" />
          <LeftRect x0={-26} x1={-8} y={-21} z0={30} z1={42} cls="f-ink" />
          <LeftRect x0={-4} x1={26} y={-21} z0={39} z1={42} cls="f-ink" />
          <LeftRect x0={-4} x1={20} y={-21} z0={33} z1={36} cls="f-ink" />
        </g>
      )
    case 'router':
      return (
        <g className="iso">
          <Ground w={80} d={46} />
          <Box w={80} d={46} h={16} />
          {[-28, -18, -8].map((x) => (
            <LeftRect key={x} x0={x} x1={x + 5} y={23} z0={5} z1={10} cls="f-led" />
          ))}
          <RightRect x={40} y0={-14} y1={14} z0={4} z1={11} cls="f-screen" />
          <polyline className="f-line" points={`${P([-24, 0, 16])} ${P([-24, 0, 52])}`} />
          <circle className="f-led" cx={P([-24, 0, 52]).split(',')[0]} cy={P([-24, 0, 52]).split(',')[1]} r="3" />
        </g>
      )
    case 'cloud':
      return (
        <g className="iso">
          <ellipse className="ground" cx="4" cy="26" rx="60" ry="14" />
          <path className="f-top" d="M-46 18 a24 24 0 0 1 6 -47 a32 32 0 0 1 60 -6 a26 26 0 0 1 20 50 Z" />
          <circle className="f-screen" cx="-2" cy="-4" r="17" />
          <path className="f-line" d="M-19 -4 H15 M-2 -21 V13 M-14 -14 Q-2 -4 -14 6 M10 -14 Q-2 -4 10 6" />
        </g>
      )
    case 'switch':
      return (
        <g className="iso">
          <Ground w={84} d={40} />
          <Box w={84} d={40} h={14} />
          {[-34, -22, -10, 2, 14, 26].map((x) => (
            <LeftRect key={x} x0={x} x1={x + 7} y={20} z0={4} z1={10} cls="f-screen" />
          ))}
        </g>
      )
    case 'camera':
      return (
        <g className="iso">
          <Ground w={44} d={44} />
          <Box w={10} d={10} h={22} oy={0} />
          <Box w={44} d={26} h={22} oz={22} />
          <ellipse className="f-screen" cx={P([0, 13, 33]).split(',')[0]} cy={P([0, 13, 33]).split(',')[1]} rx="9" ry="9" />
          <circle className="f-led" cx={P([0, 13, 33]).split(',')[0]} cy={P([0, 13, 33]).split(',')[1]} r="3.5" />
        </g>
      )
    case 'tv':
      return (
        <g className="iso">
          <Ground w={72} d={30} />
          <Box w={30} d={16} h={4} />
          <Box w={76} d={8} h={50} oz={4} />
          <LeftRect x0={-34} x1={34} y={4} z0={9} z1={50} cls="f-screen" />
          <LeftRect x0={-24} x1={6} y={4} z0={36} z1={40} cls="f-ink" />
        </g>
      )
    case 'rack':
      return (
        <g className="iso">
          <Ground w={46} d={46} />
          <Box w={46} d={46} h={36} />
          {[4, 14, 24].map((z) => (
            <g key={z}>
              <LeftRect x0={-18} x1={18} y={23} z0={z} z1={z + 7} cls="f-screen" />
              <LeftRect x0={10} x1={14} y={23} z0={z + 2.5} z1={z + 4.5} cls="f-led" />
            </g>
          ))}
        </g>
      )
    default:
      return (
        <g className="iso">
          <Ground w={50} d={50} />
          <Box w={50} d={50} h={86} />
          {[8, 34, 60].map((z) => (
            <g key={z}>
              <LeftRect x0={-20} x1={20} y={25} z0={z} z1={z + 18} cls="f-screen" />
              <LeftRect x0={10} x1={15} y={25} z0={z + 7} z1={z + 11} cls="f-led" />
              <LeftRect x0={-16} x1={4} y={25} z0={z + 7} z1={z + 11} cls="f-ink" />
            </g>
          ))}
        </g>
      )
  }
}

export function NetworkView({ proto, active }: { proto: Protocol; active: Packet | null }) {
  const scene = SCENES[proto.name]
  const pos: Record<string, Pt> = Object.fromEntries(scene.nodes.map((nd) => [nd.key, { x: nd.x * VW, y: nd.y * VH }]))
  const first = firstTouch(scene, proto)
  const reveal = Math.max(active ? active.n : 0, 2)
  const op = (id: string) => (CORE.includes(id) || (first[id] !== undefined && first[id] < reveal) ? 1 : 0.16)
  const from = active ? deviceFor(scene, active.src) : undefined
  const to = active ? deviceFor(scene, active.dst) : undefined
  const route = from && to ? pathKeys(scene, from, to).map((id) => pos[id]) : []
  while (route.length && route.length < 5) route.push(route[route.length - 1])

  return (
    <svg className="diagram" viewBox={`0 0 ${VW} ${VH}`} role="img" aria-label="Network diagram">
      <defs>
        <pattern id="grid" width="62" height="36" patternUnits="userSpaceOnUse">
          <path d="M0 0 L62 36 M62 0 L0 36" className="grid-line" />
        </pattern>
      </defs>
      <rect width={VW} height={VH} fill="url(#grid)" />
      {scene.links.map(([a, b]) => {
        const A = pos[a]
        const B = pos[b]
        return <line key={`${a}-${b}`} x1={A.x} y1={A.y} x2={B.x} y2={B.y} className="link" style={{ opacity: Math.min(op(a), op(b)) }} />
      })}
      {scene.nodes.map((nd) => {
        const hot = from === nd.key || to === nd.key
        const k = scene.scale * (nd.scale ?? 1)
        return (
          <g
            key={nd.key}
            className={hot ? 'node hot' : 'node'}
            style={{ opacity: op(nd.key), transform: `translate(${pos[nd.key].x}px, ${pos[nd.key].y}px) scale(${k})` }}
          >
            <g transform="translate(0 -4)">
              <Icon kind={nd.icon} />
            </g>
            <text y="66" textAnchor="middle" className="n-label">
              {nd.label}
            </text>
            {nd.sub && (
              <text y="84" textAnchor="middle" className="n-addr">
                {nd.sub}
              </text>
            )}
          </g>
        )
      })}
      {active && route.length > 0 && (
        <circle
          key={active.n}
          r="9"
          className={`pkt c-${active.c}`}
          style={
            Object.fromEntries(
              route.slice(0, 5).flatMap((pt, i) => [
                [`--x${i}`, `${pt.x}px`],
                [`--y${i}`, `${pt.y}px`],
              ]),
            ) as React.CSSProperties
          }
        />
      )}
    </svg>
  )
}

export function SequenceView({ proto, upTo }: { proto: Protocol; upTo: number }) {
  const scene = SCENES[proto.name]
  const dev = (a: string) => deviceFor(scene, a) ?? a
  const seen: string[] = []
  for (const k of proto.packets) for (const a of [dev(k.src), dev(k.dst)]) if (!seen.includes(a)) seen.push(a)
  const ids = seen
  const nodeOf = (id: string) => {
    const nd = scene.nodes.find((q) => q.key === id)
    return { label: nd?.label ?? id, addr: nd?.sub ?? '' }
  }
  const W = 800
  const left = 70
  const colW = (W - left - 20) / Math.max(ids.length, 1)
  const x = (id: string) => left + colW * (ids.indexOf(id) + 0.5)
  const ROW = 46
  const HEAD = 46

  // lay the packets out under their step headers
  let y = 74
  const bands: { step: number; y: number }[] = []
  const rows: { y: number; i: number }[] = []
  let cur = -1
  proto.packets.forEach((pk, i) => {
    if (pk.step !== cur) {
      cur = pk.step
      y += bands.length ? 10 : 0
      bands.push({ step: cur, y })
      y += HEAD - 14
    }
    rows.push({ y: y + 6, i })
    y += ROW
  })
  const H = y + 30

  return (
    <svg className="diagram seq" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Sequence diagram">
      <defs>
        {['blue', 'green', 'amber', 'violet', 'teal', 'slate', 'navy'].map((c) => (
          <marker key={c} id={`h-${c}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M0 0 L10 5 L0 10 Z" className={`mk c-${c}`} />
          </marker>
        ))}
      </defs>
      {ids.map((id) => (
        <g key={id}>
          <text x={x(id)} y="24" textAnchor="middle" className="n-label sm">
            {nodeOf(id).label}
          </text>
          <text x={x(id)} y="40" textAnchor="middle" className="n-addr sm">
            {nodeOf(id).addr || id}
          </text>
          <line x1={x(id)} y1="50" x2={x(id)} y2={H - 10} className="life" />
        </g>
      ))}
      {bands.map((b) => (
        <g key={b.step}>
          <line x1={left - 40} y1={b.y} x2={W - 10} y2={b.y} className="band" />
          <text x={left - 36} y={b.y + 13} className="band-t">
            STEP {b.step + 1} · {(proto.steps[b.step]?.title ?? '').toUpperCase()}
          </text>
        </g>
      ))}
      {rows.map(({ y: yy, i }) => {
        const pk = proto.packets[i]
        const x1 = x(dev(pk.src))
        const x2 = x(dev(pk.dst))
        const y2 = yy + 18
        const on = i < upTo
        const ang = (Math.atan2(y2 - yy, x2 - x1) * 180) / Math.PI
        const flip = Math.abs(ang) > 90 ? ang + (ang > 0 ? -180 : 180) : ang
        return (
          <g key={i} className={on ? `arrow on c-${pk.c}` : 'arrow'}>
            <title>{`#${pk.n} · ${pk.t} · ${pk.src} → ${pk.dst} · ${pk.proto} · ${pk.info}`}</title>
            <text x={10} y={yy + 4} className="a-time">
              {pk.t}
            </text>
            <circle cx={x1} cy={yy} r="2.6" className="adot" />
            <line x1={x1} y1={yy} x2={x2} y2={y2} markerEnd={`url(#h-${pk.c})`} />
            <g transform={`translate(${(x1 + x2) / 2} ${(yy + y2) / 2}) rotate(${flip})`}>
              <text y="-5" textAnchor="middle" className="a-label">
                {pk.lab.toUpperCase()}
              </text>
            </g>
          </g>
        )
      })}
    </svg>
  )
}

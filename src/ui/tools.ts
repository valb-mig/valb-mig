import { chalk, note, stroke } from './chalk.ts'
import { type Art, image, outline, type Piece, rounded } from './svg.ts'

export type Tool = { slug: string; name: string; link: string; icon: string; bare: boolean }

const RING = 'M320 12C284 -1 184 -4 130 10C94 20 88 48 114 66C146 86 264 88 308 73C344 60 348 29 315 13C302 7 282 3 262 2'
const HOME = 'https://github.com/valb-mig?tab=repositories'

const layout = {
  wide: {
    tile: 48, step: 40, left: 112, top: 18, start: -20, end: 346,
    ring: '',
    arrow: 'M91 40C81 43 71 40 62 31M73 30L61 30.5L64 42',
    note: [24, 26],
  },
  narrow: {
    tile: 42, step: 34, left: 19, top: 15, start: 1, end: 307,
    ring: 'translate(-77 -.7) scale(.86 .87)',
    arrow: 'M224 42C233 46 242 43 249 35M239 34L250 33.5L248 45',
    note: [270, 24],
  },
} as const

const art = (tools: Tool[], kind: keyof typeof layout): Art => (t) => {
  const l = layout[kind]
  const tiles = tools.map((tool, i) => {
    const box = { x: -l.tile / 2, y: -l.tile / 2, width: l.tile, height: l.tile }
    const inset = tool.bare ? l.tile * 0.1 : 0
    const odd = i % 2 === 1
    return `<g transform="translate(${l.left + i * l.step + l.tile / 2} ${l.top + l.tile / 2 + (odd ? 3 : 0)}) rotate(${odd ? 6 : -7})">${rounded(
      `tile-${i}`,
      box,
      l.tile * 0.22,
      `<rect x="${box.x}" y="${box.y}" width="${l.tile}" height="${l.tile}" fill="${t.surface}"/>${image({ x: box.x + inset, y: box.y + inset, width: l.tile - inset * 2, height: l.tile - inset * 2 }, tool.icon, 'xMidYMid meet')}`,
    )}${outline(box, l.tile * 0.22, t.border)}</g>`
  })
  const ring = stroke(RING, t.muted, { lasts: 1 })
  return (
    tiles.join('') +
    chalk(
      'ring',
      (l.ring ? `<g transform="${l.ring}">${ring}</g>` : ring) +
        stroke(l.arrow, t.muted, { lasts: 0.5, after: 1.2 }) +
        note('My tools', l.note[0], l.note[1], -6, t.muted, 1.6),
    )
  )
}

export function tools(items: Tool[], heights: { wide: number; narrow: number }, lift = 0): Piece[] {
  const slice = (kind: keyof typeof layout, x: number, end: number) => ({
    x,
    y: kind === 'wide' ? -4 - lift : -4,
    width: end - x,
    height: heights[kind] + (kind === 'wide' ? lift : 0),
    art: art(items, kind),
  })
  const edge = (kind: keyof typeof layout, i: number) => {
    const l = layout[kind]
    return l.left + i * l.step + (l.tile - l.step) / 2
  }
  const last = items.length - 1
  return [
    { id: 'tools-before', alt: 'My tools', link: HOME, wide: slice('wide', layout.wide.start, edge('wide', 0)) },
    ...items.map((tool, i) => ({
      id: `tool-${tool.slug.replaceAll('.', '-')}`,
      alt: tool.name,
      link: tool.link,
      wide: slice('wide', edge('wide', i), i === last ? layout.wide.end : edge('wide', i + 1)),
      narrow: slice('narrow', i ? edge('narrow', i) : layout.narrow.start, i === last ? 220 : edge('narrow', i + 1)),
    })),
    { id: 'tools-after', alt: 'My tools', link: HOME, narrow: slice('narrow', 220, layout.narrow.end) },
  ]
}

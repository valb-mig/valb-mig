import type { Weight } from '../core/text.ts'
import type { Theme } from './theme.ts'

export type Box = { x: number; y: number; width: number; height: number }
export type Art = (theme: Theme) => string
export type Frame = Box & { art: Art }
export type Piece = { id: string; alt: string; link: string; live?: string; wide?: Frame; narrow?: Frame }

const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans',Helvetica,Arial,sans-serif"

const MOTION = [
  '.draw{stroke-dasharray:1;animation:draw .8s .3s ease-out backwards}',
  '@keyframes draw{from{stroke-dashoffset:1}}',
  '.write{animation:write .7s .3s ease-out backwards}',
  '@keyframes write{from{transform:scaleX(0)}}',
  '@keyframes float{50%{transform:var(--to)}}',
  '@keyframes enter{from{transform:var(--from)}}',
  '@media (prefers-reduced-motion:reduce){*{animation:none!important}}',
].join('')

export const esc = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')

export const num = (v: number) => String(Number(v.toFixed(2)))

export const attrs = (values: Record<string, string | number | undefined>) =>
  Object.entries(values)
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => ` ${k}="${typeof v === 'number' ? num(v) : esc(v!)}"`)
    .join('')

export const move = (x: number, y: number, body: string) => `<g transform="translate(${num(x)} ${num(y)})">${body}</g>`

export const baseline = (top: number, size: number, leading: number) => top + leading / 2 + size * 0.388

type Ink = { size: number; fill: string; weight?: Weight; anchor?: string; length?: number }

export const text = (x: number, y: number, body: string, { size, fill, weight, anchor, length }: Ink) =>
  `<text${attrs({
    x,
    y,
    fill,
    'font-size': size,
    'font-weight': weight === 'bold' ? 600 : undefined,
    'text-anchor': anchor,
    textLength: length,
    lengthAdjust: length === undefined ? undefined : 'spacingAndGlyphs',
  })}>${body}</text>`

export const image = (box: Box, href: string, fit = 'xMidYMid slice') =>
  `<image${attrs({ ...box, href, preserveAspectRatio: fit })}/>`

export const rounded = (id: string, { x, y, width, height }: Box, radius: number, body: string) =>
  `<clipPath id="${id}"><rect${attrs({ x, y, width, height, rx: radius })}/></clipPath><g clip-path="url(#${id})">${body}</g>`

export const outline = ({ x, y, width, height }: Box, radius: number, stroke: string) =>
  `<rect${attrs({ x: x + 0.5, y: y + 0.5, width: width - 1, height: height - 1, rx: radius - 0.5, fill: 'none', stroke })}/>`

export const render = ({ x, y, width, height, art }: Frame, theme: Theme, shrink = 1) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${num(width / shrink)}" height="${num(height / shrink)}" viewBox="0 0 ${num(width)} ${num(height)}" font-family="${FONT}"><style>${MOTION}</style>${move(-x, -y, art(theme))}</svg>\n`

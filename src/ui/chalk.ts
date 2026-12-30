import glyphs from '../data/chalk.json' with { type: 'json' }
import { attrs, num } from './svg.ts'

const grain = (id: string, dust: number) =>
  `<filter id="${id}" x="-20%" y="-40%" width="140%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".05 .2" numOctaves="2" seed="4" result="wave"/><feDisplacementMap in="SourceGraphic" in2="wave" scale="1.4" xChannelSelector="R" yChannelSelector="G" result="bent"/><feTurbulence type="fractalNoise" baseFrequency=".5 .9" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -5 ${dust}" result="dust"/><feComposite in="bent" in2="dust" operator="in"/></filter>`

export const chalk = (id: string, body: string, dust = 3.8) => `${grain(id, dust)}<g filter="url(#${id})">${body}</g>`

type Timing = { lasts?: number; after?: number }

export const stroke = (d: string, color: string, { lasts = 0.8, after = 0.3 }: Timing = {}, width = 2.6) =>
  `<path class="draw"${attrs({
    d,
    pathLength: 1,
    fill: 'none',
    stroke: color,
    'stroke-width': width,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    style: `animation-duration:${lasts}s;animation-delay:${after}s`,
  })}/>`

type Glyph = { d: string; width: number }

const letters = (text: string) => {
  const table: Record<string, Glyph> = glyphs
  return [...text].flatMap((c) => table[c] ?? [])
}

export const reach = (text: string, size = 26) => (letters(text).reduce((sum, g) => sum + g.width, 0) * size) / 100

export function note(text: string, x: number, y: number, tilt: number, color: string, after = 0.3, size = 26) {
  const width = reach(text, size)
  const wipe = `wipe-${text.replace(/\W+/g, '-')}`
  const { body } = letters(text).reduce(
    ({ at, body }, { d, width }) => ({ at: at + width, body: d ? `${body}<path d="${d}" transform="translate(${num(at)} 0)"/>` : body }),
    { at: 0, body: '' },
  )
  return `<g transform="rotate(${tilt} ${num(x)} ${num(y)}) translate(${num(x - width / 2)} ${num(y)})"><clipPath id="${wipe}"><rect class="write" x="-4" y="${-size * 1.2}" width="${num(width + 8)}" height="${size * 1.8}" style="animation-delay:${after}s"/></clipPath><g clip-path="url(#${wipe})"><g${attrs({ transform: `scale(${size / 100})`, fill: color, stroke: color, 'stroke-width': 3 })}>${body}</g></g></g>`
}

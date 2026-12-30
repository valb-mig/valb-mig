import letters from '../data/chalk.json' with { type: 'json' }
import { attrs, num } from './svg.ts'

export type Note = keyof typeof letters

const grain = (id: string) =>
  `<filter id="${id}" x="-20%" y="-40%" width="140%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".05 .2" numOctaves="2" seed="4" result="wave"/><feDisplacementMap in="SourceGraphic" in2="wave" scale="1.4" xChannelSelector="R" yChannelSelector="G" result="bent"/><feTurbulence type="fractalNoise" baseFrequency=".5 .9" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -5 3.8" result="dust"/><feComposite in="bent" in2="dust" operator="in"/></filter>`

export const chalk = (id: string, body: string) => `${grain(id)}<g filter="url(#${id})">${body}</g>`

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

export function note(name: Note, x: number, y: number, tilt: number, color: string, after = 0.3) {
  const { d, width } = letters[name]
  const size = 26
  const reach = (width * size) / 100
  const wipe = `wipe-${name.replaceAll(' ', '-')}`
  return `<g transform="rotate(${tilt} ${num(x)} ${num(y)}) translate(${num(x - reach / 2)} ${num(y)})"><clipPath id="${wipe}"><rect class="write" x="-4" y="-30" width="${num(reach + 8)}" height="44" style="animation-delay:${after}s"/></clipPath><g clip-path="url(#${wipe})"><path${attrs({
    d,
    transform: `scale(${size / 100})`,
    fill: color,
    stroke: color,
    'stroke-width': 3,
  })}/></g></g>`
}

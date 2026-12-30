import { num } from '../svg.ts'
import { chance, type Decor, fill, ink, line, party, sway, trace } from './kit.ts'

const ribs = [-30, -20, -10, 0, 10, 20, 30]
const cloth = [ink.red, ink.gold, ink.green, ink.blue, ink.red, ink.gold]
const streamer = [ink.red, ink.gold, ink.green, ink.blue, ink.violet, ink.pink, ink.orange]

const umbrella = () =>
  `<g transform="translate(80 8) rotate(18)">${sway(
    'rotate(-10deg)',
    2.4,
    line('M0 -26L0 24C0 30 8 30 8 24', ink.steel, 2.6) +
      cloth
        .map((color, i) => {
          const [from, to] = [ribs[i]!, ribs[i + 1]!]
          return fill(`M0 -27Q${num(from * 0.92)} -22 ${from} 0Q${(from + to) / 2} -6 ${to} 0Q${num(to * 0.92)} -22 0 -27Z`, color)
        })
        .join('') +
      line('M0 -27L0 -33', ink.steel, 2.6),
  )}</g>`

export const carnival: Decor = {
  hat: umbrella,
  chart: (l) => {
    const stops = streamer.map((color, i) => `<stop offset="${num(i / 6)}" stop-color="${color}"/>`).join('')
    const confetti = Array.from({ length: l.wide ? 46 : 24 }, (_, i) => {
      const lasts = 5 + chance(i, 2) * 5
      const flat = i % 3 > 0
      return `<g transform="translate(${num(chance(i, 4) * l.width)} -34)"><g class="fall" style="animation-duration:${num(lasts)}s;animation-delay:-${num(chance(i, 6) * lasts)}s;--end:${l.tall + 40}px"><rect x="-3" y="-2" width="${flat ? 6 : 4}" height="${flat ? 3.4 : 4}" rx="${flat ? 0.8 : 2}" fill="${party[i % party.length]}" transform="rotate(${num(chance(i, 7) * 180)})"/></g></g>`
    }).join('')
    return `<style>.fall{animation:fall 7s linear infinite}@keyframes fall{0%{transform:translate(0,0) rotate(0)}100%{transform:translate(14px,var(--end)) rotate(400deg)}}@media (prefers-reduced-motion:reduce){.fall{transform:translate(0,calc(var(--end)*.5))}}</style><linearGradient id="streamer" gradientUnits="userSpaceOnUse" x2="${l.width}" y2="0">${stops}</linearGradient>${trace(l, 'url(#streamer)', ink.orange)}${confetti}`
  },
}

import { chalk } from '../chalk.ts'
import { num } from '../svg.ts'
import { chance, type Decor, fill, ink, line, peaks, sway, trace } from './kit.ts'

const shells = [ink.pink, ink.gold, ink.violet, ink.blue, ink.orange, ink.pink, ink.violet]

const ears = () =>
  `<g transform="translate(44 12) rotate(-8)">${sway(
    'rotate(-4deg)',
    4,
    fill('M-6 -1C-20 -12 -26 -34 -18 -42C-9 -46 -1 -26 -1 -2Z', ink.snow, ink.steel) +
      `<path d="M-8 -8C-15 -17 -19 -30 -16 -35C-11 -36 -7 -22 -6 -9Z" fill="${ink.pink}"/>`,
  )}${sway(
    'rotate(5deg)',
    4,
    fill('M4 -2C3 -24 12 -45 21 -41C29 -37 24 -29 29 -22C20 -23 16 -10 11 -1Z', ink.snow, ink.steel) +
      `<path d="M8 -8C9 -21 14 -34 19 -34C22 -33 20 -27 20 -24C15 -22 12 -14 10 -8Z" fill="${ink.pink}"/>`,
    0.6,
  )}</g>`

export const easter: Decor = {
  hat: ears,
  chart: (l, t) => {
    const grass = l.spots
      .filter((_, i) => i % (l.wide ? 2 : 5) === 0)
      .map(({ x, y }, i) => {
        const blade = (from: number, to: number, tall: number) => `M${num(x + from)} ${num(y - 1)}L${num(x + to)} ${num(y - tall)}`
        return blade(-3, -5, 7) + blade(0, 0, 9 + chance(i) * 2) + blade(3, 6, 6)
      })
      .join('')
    const nests = peaks(l, 7, l.wide ? 60 : 36, [3, 14, 23].map((i) => l.spots[i]!))
    const eggs = nests
      .map(({ x, y }, i) => {
        const color = shells[i]!
        const band = i % 2
          ? 'M-8.5 -13L-5 -10L-1.5 -14L2 -10L5.5 -14L8.5 -11'
          : 'M-9 -8C-4 -5 4 -5 9 -8M-7.5 -15C-3 -12.5 3 -12.5 7.5 -15'
        return `<g transform="translate(${x} ${y}) rotate(${num((chance(i, 5) - 0.5) * 26)}) scale(${l.wide ? 1 : 0.72})">${fill('M0 1C-9 1 -10.5 -7 -9 -12C-7.5 -19 -3 -24 0 -24C3 -24 7.5 -19 9 -12C10.5 -7 9 1 0 1Z', color)}${line(band, ink.snow, 2.2)}</g>`
      })
      .join('')
    return trace(l, t.green) + chalk('eggs', line(grass, t.green) + eggs, 4.15)
  },
}

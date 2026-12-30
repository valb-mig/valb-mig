import { chalk } from '../chalk.ts'
import { chance, type Decor, fill, ink, line, party, peaks, trace } from './kit.ts'

const candle = (color: string, after: number) =>
  `${fill('M-4 0L-4 -20L4 -20L4 0Z', color)}${line('M-4 -6L4 -10M-4 -13L4 -17', ink.snow, 2)}${line('M0 -20L0 -24', ink.steel, 1.6)}<g transform="translate(0 -24)"><g class="wick" style="animation-delay:-${after}s">${fill('M0 1C-6 0 -4 -7 0 -12C4 -7 6 0 0 1Z', ink.orange, ink.red)}<path d="M0 0C-2.5 0 -2 -4 0 -6C2 -4 2.5 0 0 0Z" fill="${ink.gold}"/></g></g>`

export const code = (years: number): Decor => ({
  room: { wide: 14, narrow: 12 },
  chart: (l, t) =>
    `<style>.wick{animation:wick .6s ease-in-out infinite alternate}@keyframes wick{from{transform:scale(.88,1.1) rotate(-3deg)}to{transform:scale(1.08,.94) rotate(4deg)}}</style>${trace(l, t.green)}${chalk(
      'candles',
      peaks(l, Math.min(years, l.wide ? 10 : 6), l.wide ? 40 : 30, [3, 13, 21, 27].map((i) => l.spots[i]!))
        .map(({ x, y }, i) => `<g transform="translate(${x} ${y}) scale(${l.wide ? 1 : 0.76})">${candle(party[i % party.length]!, Number(chance(i).toFixed(2)))}</g>`)
        .join(''),
      4.15,
    )}`,
})

import { chalk } from '../chalk.ts'
import { chance, type Decor, fill, ink, line, peaks, sway, trace } from './kit.ts'

const hat = () =>
  `<g transform="translate(43 12) rotate(-8)">${fill('M-21 -4C-15 -16 -9 -30 -2 -40C6 -46 15 -44 19 -37C13 -38 10 -36 10 -32C13 -22 17 -12 21 -4Z', ink.night, ink.violet)}${fill('M-20 -9C-8 -5 8 -5 19 -9L22 -2C8 2 -8 2 -22 -2Z', ink.orange)}${line('M-5 -8L5 -8L5 -1L-5 -1Z', ink.gold, 2)}${fill('M-41 0C-24 -7 24 -7 41 0C24 8 -24 8 -41 0Z', ink.night, ink.violet)}</g>`

const wing = 'M0 0C4 -7 10 -9 17 -8C14 -5 14 -2 15 1C11 -1 9 1 8 4C5 1 2 2 0 5Z'

const bat = (color: string, after: number) =>
  `<g class="wing" style="animation-delay:-${after}s">${fill(wing, color)}<g transform="scale(-1 1)">${fill(wing, color)}</g></g>${fill('M-3 -3L-3 -7L-1 -5L1 -5L3 -7L3 -3C4 2 2 6 0 7C-2 6 -4 2 -3 -3Z', color)}`

const pumpkin = `${line('M0 -11C0 -15 2 -17 5 -17', ink.green, 3)}${fill('M0 -11C-5 -14 -14 -11 -14 -1C-14 8 -6 11 0 9C6 11 14 8 14 -1C14 -11 5 -14 0 -11Z', ink.orange)}<path d="M-8 -3L-4 -7L-2 -2ZM8 -3L4 -7L2 -2ZM-8 2L-5 4L-2 2L0 4L2 2L5 4L8 2C6 8 -6 8 -8 2Z" fill="${ink.gold}"/>`

export const halloween: Decor = {
  hat,
  room: { wide: 14, narrow: 10 },
  chart: (l, t) => {
    const bats = peaks(l, l.wide ? 6 : 3, l.wide ? 80 : 60)
      .map(({ x, y }, i) => {
        const size = (l.wide ? 1 : 0.72) * (0.8 + chance(i, 3) * 0.35)
        return `<g transform="translate(${x} ${(y - (l.wide ? 18 : 13)).toFixed(1)}) scale(${size.toFixed(2)})">${sway(`translate(${i % 2 ? 9 : -9}px,-7px)`, 4 + i * 0.4, bat(t.name === 'dark' ? ink.violet : '#6639ba', Number(chance(i).toFixed(2))))}</g>`
      })
      .join('')
    return `<style>.wing{animation:wing .28s ease-in-out infinite alternate}@keyframes wing{from{transform:scaleY(1)}to{transform:scaleY(.45)}}</style>${trace(l, t.name === 'dark' ? ink.orange : '#bc4c00', 'none')}${chalk('night', `${bats}<g transform="translate(${l.width - 9} ${l.end}) scale(${l.wide ? 1 : 0.7})">${pumpkin}</g>`, 4.15)}`
  },
}

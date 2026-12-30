import { chalk } from '../chalk.ts'
import { num } from '../svg.ts'
import { chance, type Decor, fill, ink, line, party, shade, sway, trace } from './kit.ts'

const hat = () =>
  `<g transform="translate(43 12) rotate(-8)">${fill('M-20 -3C-21 -22 -12 -29 0 -28C12 -29 21 -22 20 -3Z', ink.straw)}${line('M-14 -14L-9 -26M-4 -13L-2 -27M6 -13L6 -27M14 -14L12 -25M-19 -18C-8 -22 8 -22 18 -18', shade(ink.straw), 1.2)}${fill('M-20 -10C-8 -6 8 -6 20 -10L20.5 -3C8 1 -8 1 -20.5 -3Z', ink.red)}${fill('M-44 -1C-26 -7 26 -7 44 -1C40 3 34 3 30 6C27 4 23 7 19 7C14 5 10 9 5 8C0 6 -5 9 -10 8C-15 6 -19 8 -24 6C-28 7 -32 3 -36 4C-40 3 -42 1 -44 -1Z', ink.straw)}</g>`

const bonfire = `${line('M-12 3L11 -3M-11 -3L12 3', '#9a6b3f', 4.5)}<g class="flame">${fill('M0 -2C-12 -4 -10 -16 -4 -20C-5 -14 -1 -14 -1 -20C-1 -27 3 -31 5 -33C4 -26 11 -22 11 -12C11 -5 6 -2 0 -2Z', ink.orange, ink.red)}<path d="M1 -3C-5 -4 -5 -11 -1 -14C0 -10 3 -12 3 -17C7 -12 8 -4 1 -3Z" fill="${ink.gold}"/></g>`

const shape = {
  wide: { top: -36, sag: 26, swags: 4, step: 26, flag: 7, fire: 10, scale: 1 },
  narrow: { top: -24, sag: 18, swags: 2, step: 25, flag: 6, fire: 9, scale: 0.8 },
}

export const june: Decor = {
  hat,
  room: { wide: 12, narrow: 8 },
  chart: (l, t) => {
    const s = shape[l.wide ? 'wide' : 'narrow']
    const span = l.width / s.swags
    const rope = Array.from(
      { length: s.swags },
      (_, i) => `Q${num(span * (i + 0.5))} ${s.top + s.sag} ${num(span * (i + 1))} ${s.top}`,
    ).join('')
    const flags = Array.from({ length: Math.floor(l.width / s.step) }, (_, i) => {
      const x = (i + 0.5) * s.step
      const along = (x % span) / span
      const y = s.top + 2 * along * (1 - along) * s.sag
      const cut = `M${-s.flag} 0L${s.flag} 0L${s.flag} ${num(s.flag * 2.3)}L0 ${num(s.flag * 1.55)}L${-s.flag} ${num(s.flag * 2.3)}Z`
      return `<g transform="translate(${num(x)} ${num(y)})">${sway(`rotate(${i % 2 ? 7 : -7}deg)`, Number(num(2.4 + chance(i))), fill(cut, party[i % 6]!))}</g>`
    }).join('')
    return `<style>.flame{animation:flame .5s ease-in-out infinite alternate}@keyframes flame{from{transform:scale(.94,1.06)}to{transform:scale(1.05,.95)}}</style>${trace(l, t.name === 'dark' ? ink.orange : '#bc4c00', 'none')}${chalk(
      'party',
      `${line(`M0 ${s.top}${rope}`, t.muted, 1.8)}${flags}<g transform="translate(${l.width - s.fire} ${num(l.end + 3)}) scale(${s.scale})">${bonfire}</g>`,
      4.15,
    )}`
  },
}

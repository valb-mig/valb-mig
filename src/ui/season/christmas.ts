import { chalk } from '../chalk.ts'
import { num } from '../svg.ts'
import { mix } from '../theme.ts'
import { chance, type Decor, fill, ink, line, party, shade, sway, trace } from './kit.ts'

const hat = () =>
  `<g transform="translate(43 13) rotate(-9)">${fill('M-28 -4C-27 -24 -12 -40 8 -39C26 -38 38 -26 43 -9C35 -18 29 -20 25 -19C28 -13 29 -8 28 -3Z', ink.red)}${line('M9 -37C17 -32 22 -26 25 -19', shade(ink.red), 1.6)}${fill('M-31 -7C-20 -11 20 -11 31 -7C34 -5 34 3 31 5C20 1 -20 1 -31 5C-34 3 -34 -5 -31 -7Z', ink.snow, ink.steel)}${sway('rotate(8deg)', 3, `<circle cx="43" cy="-5" r="7" fill="${ink.snow}" stroke="${ink.steel}" stroke-width="1.4"/>`)}</g>`

export const christmas: Decor = {
  hat,
  chart: (l, t) =>
    `<style>.glow{animation:glow 1.8s ease-in-out infinite alternate}@keyframes glow{from{opacity:.25}}</style>${trace(l, mix(t.green, t.canvas, 0.75))}${chalk(
      'lights',
      l.spots
        .filter((_, i) => i % (l.wide ? 2 : 4) === 1)
        .map(({ x, y }, i) => {
          const color = party[i % 5]!
          const after = `style="animation-delay:-${num(chance(i) * 2)}s"`
          return `<g transform="translate(${x} ${y})"><g opacity=".22"><circle class="glow" cy="9" r="9" fill="${color}" ${after}/></g>${line('M0 0L0 4', t.muted, 3)}<path class="glow" d="M-3.6 5C-5 11 -2 15 0 16C2 15 5 11 3.6 5Z" fill="${color}" ${after}/></g>`
        })
        .join(''),
      4.15,
    )}`,
}

import { chalk } from '../chalk.ts'
import { num } from '../svg.ts'
import { chance, type Decor, ink, line, party, peaks, trace } from './kit.ts'

const motion =
  '<style>.burst{animation:burst 2.7s ease-out infinite}@keyframes burst{0%{transform:scale(.2);opacity:0}25%{opacity:1}60%{transform:scale(1);opacity:1}100%{transform:scale(1.15);opacity:0}}</style>'

function burst(x: number, y: number, size: number, color: string, after: number) {
  const rays = Array.from({ length: 9 }, (_, i) => {
    const angle = (i / 9) * Math.PI * 2 + 0.2
    const point = (r: number) => `${num(Math.cos(angle) * r)} ${num(Math.sin(angle) * r)}`
    return `M${point(size * 0.35)}L${point(size * (i % 2 ? 0.78 : 1))}`
  }).join('')
  return `<g transform="translate(${num(x)} ${num(y)})"><g class="burst" style="animation-delay:${num(after)}s">${line(rays, color, 2.4)}</g></g>`
}

export const newyear: Decor = {
  hat: () => motion + burst(84, 2, 15, ink.gold, 0) + burst(8, -6, 10, ink.pink, 0.7) + burst(58, -14, 9, ink.blue, 1.3),
  room: { wide: 12, narrow: 6 },
  chart: (l, t) =>
    motion +
    trace(l, t.name === 'dark' ? ink.gold : '#9a6700') +
    chalk(
      'fireworks',
      peaks(l, l.wide ? 6 : 4, l.wide ? 70 : 34)
        .map((s, i) => {
          const size = (l.wide ? 17 : 11) * (0.75 + chance(i, 3) * 0.4)
          return burst(s.x, s.y - (l.wide ? 17 : 12), size, party[(i + 1) % party.length]!, i * 0.45)
        })
        .join(''),
      4.15,
    ),
}

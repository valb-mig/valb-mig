import { type Decor, ink } from './kit.ts'

const lens = ['1111111', '1211111', '1121111', '0111110', '0011100']
const PIXEL = 2.7

const pixels = (rows: string[], x: number, y: number) =>
  rows
    .flatMap((row, j) =>
      [...row].flatMap((c, i) =>
        c === '0' ? [] : [`<rect x="${(x + i * PIXEL).toFixed(1)}" y="${(y + j * PIXEL).toFixed(1)}" width="${PIXEL + 0.2}" height="${PIXEL + 0.2}" fill="${c === '2' ? ink.snow : '#010409'}"/>`],
      ),
    )
    .join('')

const glasses = () =>
  `<style>.land{animation:land 1.4s .6s steps(9) backwards}@keyframes land{from{transform:translateY(-62px)}}</style><g transform="translate(38 43) rotate(4)"><g class="land"><rect x="-23" y="-7" width="54" height="${PIXEL + 0.2}" fill="#010409"/>${pixels(lens, -20, -7)}${pixels(lens, 3, -7)}</g></g>`

export const coder: Decor = {
  hat: glasses,
  chart: (l, t) => {
    const cell = l.wide ? 6 : 5
    const snap = (v: number) => Math.round(v / cell) * cell
    const columns = Math.floor(l.width / cell)
    const level = (x: number) => {
      const at = (x / l.width) * (l.spots.length - 1)
      const [a, b] = [l.spots[Math.floor(at)]!, l.spots[Math.min(l.spots.length - 1, Math.ceil(at))]!]
      return snap(a.y + (b.y - a.y) * (at % 1))
    }
    const blocks = Array.from({ length: columns }, (_, i) => {
      const y = level(i * cell)
      const before = i ? level((i - 1) * cell) : y
      const top = Math.min(y, before + (before < y ? cell : 0))
      const bottom = Math.max(y, before - (before > y ? cell : 0))
      return Array.from(
        { length: (bottom - top) / cell + 1 },
        (_, j) => `<rect x="${i * cell}" y="${top + j * cell - cell / 2}" width="${cell - 1}" height="${cell - 1}"/>`,
      ).join('')
    }).join('')
    return `<style>.cursor{animation:cursor 1.1s steps(1) infinite}@keyframes cursor{50%{opacity:0}}</style><g fill="${t.green}" shape-rendering="crispEdges">${blocks}<rect class="cursor" x="${columns * cell + 1}" y="${snap(l.end) - cell * 1.8}" width="${cell + 1}" height="${cell * 2.6}"/></g>`
  },
}

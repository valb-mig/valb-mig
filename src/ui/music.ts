import type { Song } from '../core/music.ts'
import { clip, measure } from '../core/text.ts'
import { chalk, note, stroke } from './chalk.ts'
import { baseline, esc, type Frame, image, move, num, outline, rounded, text } from './svg.ts'

export const layout = {
  wide: { width: 846, height: 128, note: [0, 30, 1], cover: [152, 46, 68], text: 238, name: 20, artist: 14, room: 380, tall: 44, wave: 80, least: 20 },
  narrow: { width: 308, height: 140, note: [2, 18, 0.9], cover: [0, 72, 60], text: 76, name: 17, artist: 13, room: 230, tall: 22, wave: 125, least: 32 },
} as const

export type Kind = keyof typeof layout

const beat = (i: number, seed: number) => {
  const noise = Math.sin(i * 12.9898 + seed) * 43758.5453
  return noise - Math.floor(noise)
}

const level = (i: number) =>
  Math.min(1, Math.max(0.14, (0.34 + 0.3 * Math.sin(i * 0.42) + 0.22 * Math.sin(i * 1.13 + 1)) * (0.75 + beat(i, 1) * 0.5)))

export function music(song: Song & { picture: string }, kind: Kind): Frame {
  const l = layout[kind]
  const [x, y, side] = l.cover
  const title = clip(song.title, l.name, l.room, 'bold')
  const artist = clip(song.artist, l.artist, l.room)
  const start = kind === 'wide' ? l.text + Math.max(measure(title, l.name, 'bold'), measure(artist, l.artist)) + 32 : l.text
  const bars = Math.min(52, Math.max(l.least, Math.floor((l.width - start) / 7)))
  const first = kind === 'wide' ? l.width - bars * 7 + 4 : start
  const box = { x: -side / 2, y: -side / 2, width: side, height: side }
  const top = kind === 'wide' ? y + 8 : y + 2
  const leading = l.name * 1.3
  return {
    x: 0,
    y: 0,
    width: l.width,
    height: l.height,
    art: (t) =>
      `<style>.bar{animation:pulse 1s ease-in-out infinite alternate}@keyframes pulse{from{transform:scaleY(.3)}}</style><g transform="translate(${l.note[0]} ${l.note[1]}) scale(${l.note[2]})">${chalk(
        'listening',
        note('listening to', 54, 28, -4, t.muted) +
          stroke('M108 24C120 26 128 32 134 42M122 38L135 43L138 29', t.muted, { lasts: 0.5, after: 1 }),
      )}</g>` +
      move(
        x + side / 2,
        y + side / 2,
        `<g style="transform:rotate(-5deg);--to:rotate(4deg);animation:float 5s ease-in-out infinite">${rounded(
          'cover',
          box,
          8,
          `<rect x="${box.x}" y="${box.y}" width="${side}" height="${side}" fill="${t.surface}"/>${song.picture && image(box, song.picture)}`,
        )}${outline(box, 8, t.border)}</g>`,
      ) +
      text(l.text, baseline(top, l.name, leading), esc(title), { size: l.name, fill: t.text, weight: 'bold' }) +
      text(l.text, baseline(top + leading, l.artist, l.artist * 1.5), esc(artist), { size: l.artist, fill: t.muted }) +
      move(
        0,
        l.wave,
        Array.from({ length: bars }, (_, i) => {
          const tall = level(i) * l.tall
          return `<rect class="bar" x="${num(first + i * 7)}" y="${num(-tall / 2)}" width="3" height="${num(tall)}" rx="1.5" fill="${t.green}" style="animation-duration:${num(0.8 + beat(i, 2) * 0.7)}s;animation-delay:-${num(beat(i, 3) * 1.5)}s"/>`
        }).join(''),
      ),
  }
}

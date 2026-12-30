import catalog from '../data/languages.json' with { type: 'json' }
import { type Share, sentence as words } from '../core/language.ts'
import { measure } from '../core/text.ts'
import { count } from './count.ts'
import { type Frame, num, text } from './svg.ts'
import { TITLE, title } from './title.ts'

const layout = {
  wide: { size: 28, pitch: 49, dot: 5, gap: 2, top: 44 },
  narrow: { size: 21, pitch: 39, dot: 4, gap: 1.5, top: 32 },
}

export function sentence(shares: Share[], kind: keyof typeof layout, width: number): Frame {
  const { size, pitch, dot, gap, top } = layout[kind]
  const icon = size * 0.8
  const lead = icon + size * 0.28
  const space = measure(' ', size)
  const start = top + TITLE + size + 8
  const placed: { x: number; y: number; reach: number; word: ReturnType<typeof words>[number] }[] = []
  for (const word of words(shares)) {
    const reach =
      'text' in word
        ? measure(word.text, size)
        : lead + measure(word.share.name, size, 'bold') + measure(word.tail, size)
    const last = placed.at(-1)
    const x = last ? last.x + last.reach + space : 0
    const y = last?.y ?? start
    placed.push(x + reach > width && last ? { x: 0, y: y + pitch, reach, word } : { x, y, reach, word })
  }
  const bottom = placed.at(-1)?.y ?? start
  const total = shares.reduce((sum, s) => sum + s.count, 0)
  return {
    x: 0,
    y: 0,
    width,
    height: bottom + 58,
    art: (t) =>
      title('What I code in', top, t) +
      placed
        .map(({ x, y, reach, word }) => {
          if ('text' in word) return text(x, y, word.text, { size, fill: t.muted, length: reach })
          const { share, tail } = word
          const { color, icon: glyph } = catalog[share.name]
          const bold = measure(share.name, size, 'bold')
          const dots = Array.from(
            { length: share.count },
            (_, i) => `<circle cx="${num(x + 1 + dot / 2 + i * (dot + gap))}" cy="${num(y + size * 0.42)}" r="${dot / 2}" fill="${color}"/>`,
          ).join('')
          return (
            `<g transform="translate(${num(x)} ${num(y - icon * 0.88)}) scale(${num(icon / 16)})" color="${t.text}">${glyph}</g>` +
            text(x + lead, y, share.name, { size, fill: t.text, weight: 'bold', length: bold }) +
            (tail && text(x + lead + bold, y, tail, { size, fill: t.muted })) +
            dots
          )
        })
        .join('') +
      count(0, bottom + 46, `${total} public projects in ${shares.length} languages`, t),
  }
}

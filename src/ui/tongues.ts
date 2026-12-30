import catalog from '../data/languages.json' with { type: 'json' }
import type { Language } from '../core/language.ts'
import { measure } from '../core/text.ts'
import { num, text } from './svg.ts'
import { mix, type Theme } from './theme.ts'

export function tongues(names: Language[], x: number, y: number, size: number, t: Theme) {
  const icon = size + 2
  return names.reduce(
    ({ at, body }, name) => {
      const { color, icon: glyph } = catalog[name]
      return {
        at: at + icon + 6 + measure(name, size) + 14,
        body: `${body}<g transform="translate(${num(at)} ${num(y - icon * 0.82)}) scale(${num(icon / 16)})" color="${mix(color, t.text, 0.72)}">${glyph}</g>${text(at + icon + 6, y, name, { size, fill: t.text })}`,
      }
    },
    { at: x, body: '' },
  ).body
}

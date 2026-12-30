import widths from '../data/widths.json' with { type: 'json' }

export type Weight = keyof typeof widths

export const measure = (text: string, size: number, weight: Weight = 'regular') => {
  const table: Record<string, number> = widths[weight]
  return [...text].reduce((sum, c) => sum + (table[c] ?? 1), 0) * size
}

export function wrap(text: string, size: number, room: number) {
  return text.split(' ').reduce<string[]>((lines, word) => {
    const last = lines.at(-1)
    if (last !== undefined && measure(`${last} ${word}`, size) <= room) lines[lines.length - 1] = `${last} ${word}`
    else lines.push(word)
    return lines
  }, [])
}

export const brief = (text: string) => `${text.split(':')[0]!.replace(/\.$/, '')}.`

export function clip(text: string, size: number, room: number, weight: Weight = 'regular') {
  if (measure(text, size, weight) <= room) return text
  const kept = [...text]
  while (kept.length && measure(`${kept.join('').trimEnd()}…`, size, weight) > room) kept.pop()
  return `${kept.join('').trimEnd()}…`
}

import { curve, weeks } from '../core/curve.ts'
import { chalk, note, reach } from './chalk.ts'
import { count } from './count.ts'
import { type Decor, trace } from './season/kit.ts'
import { type Frame, move } from './svg.ts'

const layout = {
  wide: { top: 28, tall: 96, note: 28, drop: 3, extra: 0 },
  narrow: { top: 20, tall: 72, note: 22, drop: 36, extra: 28 },
}

export function chart(days: number[], kind: keyof typeof layout, width: number, decor: Decor & { greeting?: string } = {}): Frame {
  const l = layout[kind]
  const top = l.top + (decor.room?.[kind] ?? 0)
  const line = { ...curve(weeks(days), width - 6, l.tall), width: width - 6, tall: l.tall, wide: kind === 'wide' }
  const total = days.reduce((a, b) => a + b, 0).toLocaleString('en-US')
  const caption = top + l.tall + 24
  const { greeting } = decor
  return {
    x: 0,
    y: 0,
    width,
    height: caption + 12 + (greeting ? l.extra : 0),
    art: (t) =>
      move(0, top, decor.chart?.(line, t) ?? trace(line, t.green)) +
      count(0, caption, `${total} contributions in the last year`, t) +
      (greeting
        ? chalk('greeting', note(greeting, width - 6 - reach(greeting, l.note) / 2, caption + l.drop, -3, t.muted, 0.6, l.note))
        : ''),
  }
}

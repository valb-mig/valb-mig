import { curve, weeks } from '../core/curve.ts'
import { count } from './count.ts'
import { type Frame, move } from './svg.ts'

const layout = { wide: { top: 28, tall: 96 }, narrow: { top: 20, tall: 72 } }

export function chart(days: number[], kind: keyof typeof layout, width: number): Frame {
  const { top, tall } = layout[kind]
  const { path, end } = curve(weeks(days), width - 6, tall)
  const total = days.reduce((a, b) => a + b, 0).toLocaleString('en-US')
  return {
    x: 0,
    y: 0,
    width,
    height: top + tall + 36,
    art: (t) =>
      move(
        0,
        top,
        `<path d="${path}" fill="none" stroke="${t.green}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${width - 6}" cy="${end}" r="5" fill="${t.green}"/>`,
      ) + count(0, top + tall + 24, `${total} contributions in the last year`, t),
  }
}

import type { Theme } from './theme.ts'
import { text } from './svg.ts'

export const count = (x: number, y: number, body: string, t: Theme) =>
  text(x, y, body.replace(/[\d,]+/g, (n) => `<tspan font-weight="600" fill="${t.text}">${n}</tspan>`), {
    size: 14,
    fill: t.muted,
  })

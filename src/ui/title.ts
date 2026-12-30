import { measure } from '../core/text.ts'
import { chalk, stroke } from './chalk.ts'
import { baseline, move, num, text } from './svg.ts'
import type { Theme } from './theme.ts'

export const TITLE = 44

export function title(body: string, top: number, t: Theme) {
  const width = measure(body, 20, 'bold')
  const at = (share: number) => num(share * (width + 8) - 2)
  const line = `M${at(0.013)} 5.7C${at(0.253)} 3 ${at(0.613)} 2.6 ${at(0.98)} 4C${at(0.747)} 5.2 ${at(0.467)} 7.4 ${at(0.2)} 11`
  return move(
    0,
    top,
    text(0, baseline(0, 20, 26), body, { size: 20, fill: t.text, weight: 'bold', length: width }) +
      move(0, 26, chalk('underline', stroke(line, t.muted, {}, 3))),
  )
}

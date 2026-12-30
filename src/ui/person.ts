import { measure } from '../core/text.ts'
import { chalk } from './chalk.ts'
import { type Art, baseline, esc, type Frame, image, outline, rounded, text } from './svg.ts'

type Person = { name: string; time: string; photo: string; hat?: Art }

export const LIFT = 34

const layout = {
  wide: { photo: 88, gap: 20, name: 32, detail: 16, leading: 22.4, step: 4, top: 2, radius: 19 },
  narrow: { photo: 68, gap: 14, name: 24, detail: 14, leading: 19.6, step: 4, top: 1, radius: 15 },
}

export function person({ name, time, photo, hat }: Person, kind: keyof typeof layout, width: number, height: number): Frame {
  const l = layout[kind]
  const x = l.photo + l.gap
  const role = 'as a software developer'.split(' ')
  const room = width - x - measure(`${time} `, l.detail, 'bold')
  const fits = role.reduce((n, _, i) => (measure(role.slice(0, i + 1).join(' '), l.detail) <= room ? i + 1 : n), 0)
  const lines = [role.slice(0, fits).join(' '), role.slice(fits).join(' ')].filter((line, i) => i === 0 || line)
  const block = l.name * 1.2 + l.step + lines.length * l.leading
  const top = l.top + (l.photo - block) / 2
  const box = { x: 0, y: l.top, width: l.photo, height: l.photo }
  return {
    x: 0,
    y: hat ? -LIFT : 0,
    width,
    height: height + (hat ? LIFT : 0),
    art: (t) =>
      rounded('photo', box, l.radius, image(box, photo)) +
      outline(box, l.radius, t.border) +
      text(x, baseline(top, l.name, l.name * 1.2), esc(name), { size: l.name, fill: t.text, weight: 'bold' }) +
      lines
        .map((line, i) =>
          text(
            x,
            baseline(top + l.name * 1.2 + l.step + i * l.leading, l.detail, l.leading),
            i ? line : `<tspan font-weight="600" fill="${t.text}">${time}</tspan> ${line}`,
            { size: l.detail, fill: t.muted },
          ),
        )
        .join('') +
      (hat ? `<g transform="scale(${l.photo / 88})">${chalk('hat', hat(t), 4.15)}</g>` : ''),
  }
}

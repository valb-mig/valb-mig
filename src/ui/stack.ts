import type { Language } from '../core/language.ts'
import type { Project, Raster } from '../core/port.ts'
import { measure, wrap } from '../core/text.ts'
import { chalk, note, stroke } from './chalk.ts'
import { photo } from './photo.ts'
import { baseline, esc, type Frame, image, move, rounded, text } from './svg.ts'
import { title } from './title.ts'
import { tongues } from './tongues.ts'

const layout = {
  wide: { top: 44, photos: 98, tall: 456, gap: 28, icon: 52, inset: 68, name: 28, detail: 16, small: 13, note: 1, end: 12 },
  narrow: { top: 32, photos: 116, tall: 166, gap: 18, icon: 40, inset: 52, name: 22, detail: 14, small: 12, note: 0.82, end: 8 },
}

const poses = {
  left: { x: 0.01, y: 0.4, width: 0.5, tilt: -8, drift: { y: 5, tilt: -1, lasts: 9 }, from: { x: 0.38, y: -0.34 } },
  right: { x: 0.68, y: 0.17, width: 0.27, tilt: 9, drift: { y: 6, tilt: 1.2, lasts: 10 }, from: { x: -0.8, y: -0.12 } },
  front: { x: 0.13, y: 0, width: 0.74, tilt: 0, drift: { y: -5, tilt: 0, lasts: 8 }, from: undefined },
}

export async function stack(project: Project, languages: Language[], raster: Raster, kind: keyof typeof layout, width: number): Promise<Frame> {
  const l = layout[kind]
  const [front, left, right] = project.shots
  const layers = [
    { url: left, name: 'left' as const },
    { url: right, name: 'right' as const },
    { url: front, name: 'front' as const },
  ].flatMap(({ url, name }) => (url ? [{ url, name }] : []))
  const photos = await Promise.all(
    layers.map(async ({ url, name }) => {
      const pose = poses[name]
      const { width: w, height: h } = await raster.size(url)
      const size = { width: pose.width * width, height: (pose.width * width * h) / w }
      return {
        name,
        pose,
        ...size,
        href: await raster.cut(url, { x: 0, y: 0, width: w, height: h }, size.width * (kind === 'wide' ? 1.8 : 2.4)),
      }
    }),
  )
  const icon = project.icon && (await raster.icon(project.icon))
  const lines = wrap(project.text, l.detail, width - l.inset)
  const info = l.photos + l.tall + l.gap
  const leading = l.detail * 1.5
  const words = info + l.name * 1.15 + 6
  const tail = words + lines.length * leading + 8
  return {
    x: 0,
    y: 0,
    width,
    height: tail + 20 + l.end,
    art: (t) =>
      title("What I'm building", l.top, t) +
      move(
        0,
        l.photos,
        photos
          .map(({ name, pose, href, width: w, height: h }) =>
            photo({
              id: name,
              href,
              center: { x: pose.x * width + w / 2, y: pose.y * l.tall + h / 2 },
              width: w,
              height: h,
              tilt: pose.tilt,
              border: t.border,
              drift: pose.drift,
              ...(pose.from && { from: { x: pose.from.x * w, y: pose.from.y * h } }),
            }),
          )
          .join(''),
      ) +
      `<g transform="translate(${width - 120 * l.note} ${l.photos - (kind === 'wide' ? 26 : 48)}) scale(${l.note})">${chalk(
        'start',
        note('start here', 62, 24, 5, t.muted, 0.3) +
          stroke('M70 36C74 58 56 74 24 74M36 64L22 74L36 84', t.muted, { lasts: 0.5, after: 1 }),
      )}</g>` +
      (icon
        ? rounded('icon', { x: 0, y: info, width: l.icon, height: l.icon }, l.icon * 0.22, image({ x: 0, y: info, width: l.icon, height: l.icon }, icon))
        : '') +
      text(icon ? l.inset : 0, baseline(info, l.name, l.name * 1.15), esc(project.name), {
        size: l.name,
        fill: t.text,
        weight: 'bold',
        length: measure(project.name, l.name, 'bold'),
      }) +
      lines
        .map((line, i) => text(icon ? l.inset : 0, baseline(words + i * leading, l.detail, leading), esc(line), { size: l.detail, fill: t.muted }))
        .join('') +
      tongues(languages, icon ? l.inset : 0, tail + 14, l.small, t),
  }
}

export const more = (kind: keyof typeof layout, width: number): Frame => ({
  x: 0,
  y: 0,
  width,
  height: kind === 'wide' ? 84 : 72,
  art: (t) =>
    move(
      0,
      16,
      chalk(
        'more',
        note('and there is more', 92, 26, -3, t.muted) +
          stroke('M184 20C200 23 205 34 200 50M191 41L200 52L210 43', t.muted, { lasts: 0.5, after: 1 }),
      ),
    ),
})

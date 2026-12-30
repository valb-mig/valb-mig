import type { Shape } from '../core/bento.ts'
import type { Language } from '../core/language.ts'
import type { Crop, Project, Raster } from '../core/port.ts'
import { brief, measure, wrap } from '../core/text.ts'
import { photo } from './photo.ts'
import { type Art, baseline, esc, image, move, num, outline, rounded, text } from './svg.ts'
import { tongues } from './tongues.ts'

type Pose = { width: number; x: number; y: number; tilt: number; phone?: boolean }
export type Look = { back?: string; front?: string; zoom?: number; focus?: [number, number] }
export type Size = { width: number; height: number }

const RADIUS = 12
const BLEED = 14
const FADE = 44

const poses: Record<Exclude<Shape, 'low'>, Pose[]> = {
  broad: [{ width: 0.72, x: 0.34, y: 30, tilt: -4 }],
  banner: [{ width: 0.8, x: 0.24, y: 30, tilt: 3 }],
  tall: [{ width: 0.66, x: 0.17, y: 28, tilt: 5, phone: true }],
  square: [{ width: 1.08, x: 0.09, y: 30, tilt: -5 }],
  full: [
    { width: 0.58, x: 0.05, y: 34, tilt: -3 },
    { width: 0.19, x: 0.7, y: 24, tilt: 6, phone: true },
  ],
}

const slugify = (url: string) => url.split('/').at(-1)!.replace(/\.\w+$/, '')

function crop(from: Size, to: Size, zoom: number, [fx, fy]: [number, number]): Crop {
  const scale = Math.max(to.width / from.width, to.height / from.height) * zoom
  const width = to.width / scale
  const height = to.height / scale
  return { x: (from.width - width) * fx, y: (from.height - height) * fy, width, height }
}

async function backdrop(url: string, look: Look, size: Size, raster: Raster) {
  const area = { width: size.width + BLEED * 2, height: size.height + BLEED * 2 }
  const cut = crop(await raster.size(url), area, look.zoom ?? 1.4, look.focus ?? [0.5, 0.5])
  const low = { ...cut, y: cut.y + cut.height * 0.6, height: cut.height * 0.4 }
  return Promise.all([raster.cut(url, cut, area.width * 1.5), raster.haze(url, low)])
}

export async function card(id: string, project: Project, languages: Language[], shape: Shape, size: Size, look: Look, raster: Raster): Promise<Art> {
  const { width, height } = size
  const box = { x: 0, y: 0, width, height }
  const low = shape === 'low'
  const icon = project.icon && (await raster.icon(project.icon))
  const lines = wrap(low || shape === 'square' ? brief(project.text) : project.text, 13, width - (low ? 144 : 32))
  const foot = 34 + lines.length * 19 + 6 + 20
  const top = low ? (height - foot) / 2 : height - foot - 13

  const info: Art = (t) =>
    (icon ? rounded(`${id}-icon`, { x: 16, y: top, width: 24, height: 24 }, 5, image({ x: 16, y: top, width: 24, height: 24 }, icon, 'xMidYMid meet')) : '') +
    text(icon ? 49 : 16, baseline(top, 16, 24), esc(project.name), { size: 16, fill: t.text, weight: 'bold', length: measure(project.name, 16, 'bold') }) +
    lines.map((line, i) => text(16, baseline(top + 30 + i * 19, 13, 19), esc(line), { size: 13, fill: t.text })).join('') +
    tongues(languages, 16, top + 30 + lines.length * 19 + 20, 12, t)

  if (low || !project.shots.length) {
    return (t) =>
      rounded(
        id,
        box,
        RADIUS,
        `<rect width="${width}" height="${height}" fill="${t.surface}"/>${
          icon
            ? move(
                width - 43,
                height / 2,
                `<g style="transform:rotate(12deg);--to:translate(0,6px) rotate(5deg);animation:float 24s ease-in-out infinite">${rounded(`${id}-mark`, { x: -73, y: -73, width: 146, height: 146 }, 32, image({ x: -73, y: -73, width: 146, height: 146 }, icon, 'xMidYMid meet'))}</g>`,
              )
            : ''
        }${info(t)}`,
      ) + outline(box, RADIUS, t.border)
  }

  const named = (name?: string) => project.shots.find((url) => slugify(url) === name)
  const sizes = await Promise.all(project.shots.map(async (url) => ({ url, ...(await raster.size(url)) })))
  const upright = sizes.filter((s) => s.height > s.width).map((s) => s.url)
  const back = named(look.back) ?? project.shots[1] ?? project.shots[0]!
  const front = named(look.front) ?? project.shots[0]!
  const [backing, haze] = await backdrop(back, look, size, raster)
  const photos = await Promise.all(
    poses[shape as Exclude<Shape, 'low'>].flatMap((pose) => {
      const url = pose.phone ? (upright[0] ?? (shape === 'tall' ? front : undefined)) : front
      if (!url) return []
      const from = sizes.find((s) => s.url === url)!
      const w = pose.width * width
      const seen = Math.min((from.height * w) / from.width, height - pose.y + 30)
      const cut = { x: 0, y: 0, width: from.width, height: (seen * from.width) / w }
      return [raster.cut(url, cut, w * 2).then((href) => ({ pose, href, width: w, height: seen }))]
    }),
  )

  return (t) => {
    const mist = { x: 0, y: top - 10 - FADE, width, height: height - top + 10 + FADE }
    return (
      rounded(
        id,
        box,
        RADIUS,
        `<g style="--to:translate(${BLEED - 2}px,-${BLEED - 4}px);animation:float 48s ease-in-out infinite">${image({ x: -BLEED, y: -BLEED, width: width + BLEED * 2, height: height + BLEED * 2 }, backing)}</g>` +
          `<rect width="${width}" height="${height}" fill="${t.canvas}" opacity="${t.veil}"/>` +
          photos
            .map(({ pose, href, width: w, height: h }, i) =>
              photo({
                id: `${id}-photo-${i}`,
                href,
                center: { x: pose.x * width + w / 2, y: pose.y + h / 2 },
                width: w,
                height: h,
                tilt: pose.tilt,
                radius: pose.phone ? 16 : 8,
                border: t.border,
                drift: { y: -5, tilt: 0, lasts: pose.phone ? 11 : 9 },
              }),
            )
            .join('') +
          `<linearGradient id="${id}-fade" x2="0" y2="1"><stop stop-color="#fff" stop-opacity="0"/><stop offset="${num(FADE / mist.height)}" stop-color="#fff"/></linearGradient><mask id="${id}-mist"><rect x="0" y="${num(mist.y)}" width="${width}" height="${num(mist.height)}" fill="url(#${id}-fade)"/></mask><g mask="url(#${id}-mist)">${image(mist, haze)}<rect x="0" y="${num(mist.y)}" width="${width}" height="${num(mist.height)}" fill="${t.canvas}" opacity="${t.glass}"/></g>` +
          info(t),
      ) + outline(box, RADIUS, t.border)
    )
  }
}

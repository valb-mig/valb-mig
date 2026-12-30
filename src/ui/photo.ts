import { type Box, image, move, num, outline, rounded } from './svg.ts'

type Photo = {
  id: string
  href: string
  center: { x: number; y: number }
  width: number
  height: number
  tilt: number
  radius?: number
  border: string
  drift: { y: number; tilt: number; lasts: number }
  from?: { x: number; y: number }
}

export function photo({ id, href, center, width, height, tilt, radius = 8, border, drift, from }: Photo) {
  const box: Box = { x: -width / 2, y: -height / 2, width, height }
  const shadow = `<filter id="${id}-shade" x="-20%" y="-20%" width="140%" height="150%"><feGaussianBlur stdDeviation="14"/></filter><rect x="${num(box.x)}" y="${num(box.y + 14)}" width="${num(width)}" height="${num(height)}" rx="${radius}" fill="#010409" opacity=".42" filter="url(#${id}-shade)"/>`
  const pose = (y: number, angle: number) => `translate(0,${y}px) rotate(${angle}deg)`
  const enter = from && `enter .9s cubic-bezier(.2,.8,.2,1) backwards,`
  const style = [
    `transform:${pose(0, tilt)}`,
    `--to:${pose(drift.y, tilt + drift.tilt)}`,
    from && `--from:translate(${num(from.x)}px,${num(from.y)}px) rotate(0deg)`,
    `animation:${enter ?? ''}float ${drift.lasts}s 1.2s ease-in-out infinite`,
  ]
    .filter(Boolean)
    .join(';')
  return move(
    center.x,
    center.y,
    `<g style="${style}">${shadow}${rounded(id, box, radius, image(box, href))}${outline(box, radius, border)}</g>`,
  )
}

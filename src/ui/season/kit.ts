import type { Art } from '../svg.ts'
import { mix, type Theme } from '../theme.ts'

export type Spot = { x: number; y: number }
export type Line = { spots: Spot[]; path: string; end: number; width: number; tall: number; wide: boolean }
export type Decor = {
  hat?: Art
  room?: { wide: number; narrow: number }
  chart?: (line: Line, theme: Theme) => string
}

export const ink = {
  red: '#e5534b',
  gold: '#e3b341',
  green: '#3fb950',
  blue: '#4493f8',
  pink: '#f778ba',
  violet: '#a371f7',
  orange: '#f0883e',
  snow: '#f0f6fc',
  straw: '#d9b15c',
  steel: '#9198a1',
  night: '#2d2440',
}

export const party = [ink.red, ink.gold, ink.blue, ink.green, ink.pink, ink.orange, ink.violet]

export const shade = (color: string) => mix(color, '#010409', 0.72)

export const fill = (d: string, color: string, edge = shade(color)) =>
  `<path d="${d}" fill="${color}" stroke="${edge}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>`

export const line = (d: string, color: string, width = 2) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`

export const sway = (to: string, lasts: number, body: string, after = 0) =>
  `<g style="--to:${to};animation:float ${lasts}s ${after}s ease-in-out infinite">${body}</g>`

export const chance = (i: number, seed = 1) => {
  const v = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453
  return v - Math.floor(v)
}

export const trace = (l: Line, color: string, dot = color) =>
  `${line(l.path, color)}<circle cx="${l.width}" cy="${l.end}" r="5" fill="${dot}"/>`

const apart = (spots: Spot[], gap: number) =>
  spots.reduce<Spot[]>((kept, s) => (kept.every((k) => Math.abs(k.x - s.x) > gap) ? [...kept, s] : kept), [])

export const peaks = ({ spots }: Line, count: number, gap: number, extra: Spot[] = []) =>
  apart(
    [
      ...spots
        .slice(2, -2)
        .filter((s, i, all) => s.y <= (all[i - 1]?.y ?? Infinity) && s.y <= (all[i + 1]?.y ?? Infinity))
        .sort((a, b) => a.y - b.y),
      ...extra,
    ],
    gap,
  ).slice(0, count)

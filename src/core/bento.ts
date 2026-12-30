import type { Project } from './port.ts'

export type Shape = 'broad' | 'banner' | 'tall' | 'square' | 'low' | 'full'
export type Slot = { shape: Shape; x: number; y: number; width: number; height: number }

export const slots: Slot[] = [
  { shape: 'broad', x: 0, y: 0, width: 559, height: 332 },
  { shape: 'tall', x: 575, y: 0, width: 271, height: 506 },
  { shape: 'square', x: 0, y: 348, width: 271, height: 332 },
  { shape: 'low', x: 287, y: 348, width: 272, height: 158 },
  { shape: 'banner', x: 287, y: 522, width: 559, height: 332 },
  { shape: 'low', x: 0, y: 696, width: 271, height: 158 },
  { shape: 'full', x: 0, y: 870, width: 846, height: 332 },
]

export const rows = [
  { top: 0, bottom: 340, cuts: [[0, 0, 567], [1, 567, 846]] },
  { top: 340, bottom: 514, cuts: [[2, 0, 279], [3, 279, 567], [1, 567, 846]] },
  { top: 514, bottom: 688, cuts: [[2, 0, 279], [4, 279, 846]] },
  { top: 688, bottom: 862, cuts: [[5, 0, 279], [4, 279, 846]] },
  { top: 862, bottom: 1202, cuts: [[6, 0, 846]] },
] as { top: number; bottom: number; cuts: [slot: number, from: number, to: number][] }[]

export function arrange(projects: Project[]) {
  if (projects.length < slots.length) throw new Error(`the bento needs ${slots.length} projects, got ${projects.length}`)
  const chosen = projects.slice(0, slots.length)
  const lows = slots.filter((s) => s.shape === 'low').length
  const plain = chosen.filter((p) => !p.shots.length)
  const pictured = chosen.filter((p) => p.shots.length)
  const small = [...plain, ...pictured.reverse()].slice(0, lows).reverse()
  const large = chosen.filter((p) => !small.includes(p))
  return slots.map((slot) => ({ slot, project: (slot.shape === 'low' ? small : large).shift()! }))
}

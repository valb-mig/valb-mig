import { arrange, rows, type Shape } from '../core/bento.ts'
import { used } from '../core/language.ts'
import type { Project, Raster } from '../core/port.ts'
import { card, type Look } from './card.ts'
import { move, type Piece } from './svg.ts'

const tall: Record<Shape, number> = { broad: 304, banner: 304, tall: 462, square: 290, low: 128, full: 316 }

export async function bento(projects: Project[], looks: Record<string, Look>, raster: Raster, width: number): Promise<Piece[][]> {
  const cards = await Promise.all(
    arrange(projects).map(async ({ slot, project }) => {
      const id = project.slug.replaceAll('.', '-')
      const look = looks[project.slug] ?? {}
      const languages = used(project.repos)
      const size = { width, height: tall[slot.shape] }
      return {
        id,
        project,
        slot,
        wide: await card(id, project, languages, slot.shape, slot, look, raster),
        narrow: { x: 0, y: 0, width, height: size.height + 12, art: await card(id, project, languages, slot.shape, size, look, raster) },
      }
    }),
  )
  const seen = new Set<string>()
  return rows.map(({ top, bottom, cuts }) =>
    cuts.map(([index, from, to]) => {
      const { id, project, slot, wide, narrow } = cards[index]!
      const again = seen.has(id)
      seen.add(id)
      return {
        id: again ? `${id}-below` : id,
        alt: again ? '' : `${project.name}: ${project.text}`,
        link: project.link,
        wide: { x: from, y: top, width: to - from, height: bottom - top, art: (t) => move(slot.x, slot.y, wide(t)) },
        ...(!again && { narrow }),
      } satisfies Piece
    }),
  )
}

import { esc, num, type Piece } from './svg.ts'

const tiers = [
  { until: 389, kind: 'narrow', shrink: 1.12 },
  { until: 1011, kind: 'narrow', shrink: 1 },
  { until: 1099, kind: 'wide', shrink: 1.52 },
  { until: 1199, kind: 'wide', shrink: 1.31 },
  { until: 1299, kind: 'wide', shrink: 1.14 },
] as const

const picture = (base: string, piece: Piece) => {
  const file = (kind: 'wide' | 'narrow', theme: string, shrink = 1) => {
    if (piece.live) return `${piece.live}?size=${kind}&amp;theme=${theme}${shrink === 1 ? '' : `&amp;shrink=${num(shrink)}`}`
    const path = piece[kind] ? `${theme}/${kind}/${piece.id}.svg` : 'blank.svg'
    return `${base}/${path}${shrink === 1 ? '' : ` ${num(shrink)}x`}`
  }
  const source = (media: string, srcset: string) => `<source media="${media}" srcset="${srcset}">`
  return [
    `<a href="${esc(piece.link)}"><picture>`,
    ...tiers.flatMap(({ until, kind, shrink }) => [
      source(`(max-width: ${until}px) and (prefers-color-scheme: dark)`, file(kind, 'dark', shrink)),
      source(`(max-width: ${until}px)`, file(kind, 'light', shrink)),
    ]),
    source('(prefers-color-scheme: dark)', file('wide', 'dark')),
    `<img align="top" src="${file('wide', 'light')}" alt="${esc(piece.alt)}"${piece.alt ? ` title="${esc(piece.alt.split(':')[0]!)}"` : ''}>`,
    '</picture></a>',
  ].join('')
}

export const readme = (base: string, blocks: Piece[][][]) =>
  `${blocks.map((lines) => `<p>${lines.map((line) => line.map((piece) => picture(base, piece)).join('')).join('<br>')}</p>`).join('\n\n')}\n`

import { esc, num, type Piece } from './svg.ts'

const tiers = [
  { until: 389, kind: 'narrow', shrink: 1.12 },
  { until: 1011, kind: 'narrow', shrink: 1 },
  { until: 1099, kind: 'wide', shrink: 1.52 },
  { until: 1199, kind: 'wide', shrink: 1.31 },
  { until: 1299, kind: 'wide', shrink: 1.14 },
] as const

const picture = (base: string, piece: Piece) => {
  const file = (kind: 'wide' | 'narrow', theme: string) =>
    piece[kind] ? `${base}/${theme}/${kind}/${piece.id}.svg` : `${base}/blank.svg`
  const source = (media: string, src: string, shrink: number) =>
    `<source media="${media}" srcset="${src}${shrink === 1 ? '' : ` ${num(shrink)}x`}">`
  return [
    `<a href="${esc(piece.link)}"><picture>`,
    ...tiers.flatMap(({ until, kind, shrink }) => [
      source(`(max-width: ${until}px) and (prefers-color-scheme: dark)`, file(kind, 'dark'), shrink),
      source(`(max-width: ${until}px)`, file(kind, 'light'), shrink),
    ]),
    source('(prefers-color-scheme: dark)', file('wide', 'dark'), 1),
    `<img align="top" src="${file('wide', 'light')}" alt="${esc(piece.alt)}"${piece.alt ? ` title="${esc(piece.alt.split(':')[0]!)}"` : ''}>`,
    '</picture></a>',
  ].join('')
}

export const readme = (base: string, blocks: Piece[][][]) =>
  `${blocks.map((lines) => `<p>${lines.map((line) => line.map((piece) => picture(base, piece)).join('')).join('<br>')}</p>`).join('\n\n')}\n`

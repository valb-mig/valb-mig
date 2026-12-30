import { timingSafeEqual } from 'node:crypto'
import { playing } from '../src/core/music.ts'
import { type Kind, layout, music } from '../src/ui/music.ts'
import { render } from '../src/ui/svg.ts'
import { themes } from '../src/ui/theme.ts'
import { current, keep } from './_song.ts'

const BLANK = '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>'

const allowed = (header: string | null) => {
  const token = Buffer.from(`Bearer ${process.env['MUSIC_TOKEN'] ?? ''}`)
  const given = Buffer.from(header ?? '')
  return token.length > 39 && given.length === token.length && timingSafeEqual(given, token)
}

async function picture(url: string) {
  if (!url) return ''
  const res = await fetch(url, { signal: AbortSignal.timeout(5_000) }).catch(() => undefined)
  const type = res?.headers.get('content-type') ?? ''
  if (!res?.ok || !/^image\/(jpeg|png|webp)$/.test(type)) return ''
  const data = Buffer.from(await res.arrayBuffer())
  return data.length < 300_000 ? `data:${type};base64,${data.toString('base64')}` : ''
}

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams
  const theme = themes.find((t) => t.name === query.get('theme')) ?? themes[1]!
  const size = query.get('size') ?? ''
  const kind: Kind = size in layout ? (size as Kind) : 'wide'
  const shrink = Math.min(3, Math.max(1, Number(query.get('shrink')) || 1))
  const song = await current()
  return new Response(song ? render(music(song, kind), theme, shrink) : BLANK, {
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'no-cache, max-age=0',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; img-src data:",
    },
  })
}

export async function POST(request: Request) {
  if (!allowed(request.headers.get('authorization'))) return new Response(null, { status: 401 })
  const song = playing(await request.json().catch(() => undefined))
  if (song) await keep({ ...song, picture: await picture(song.cover) })
  return new Response(null, { status: 204 })
}

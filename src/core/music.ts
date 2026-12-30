export type Song = { title: string; artist: string; cover: string; link: string }

const COVER = /^https:\/\/(i\.ytimg\.com|[a-z0-9-]+\.googleusercontent\.com)\/[^\s"'<>]*$/
const LINK = /^https:\/\/music\.youtube\.com\/watch\?v=[\w-]{11}$/

const line = (v: unknown) => (typeof v === 'string' ? v.trim().slice(0, 200) : '')

export function playing(input: unknown): Song | undefined {
  if (!input || typeof input !== 'object') return
  const { state, title, artist, cover, url } = input as Record<string, unknown>
  if (state !== 'playing' || !line(title)) return
  return {
    title: line(title),
    artist: line(artist),
    cover: COVER.test(line(cover)) ? line(cover).replace(/=w\d+-h\d+/, '=w192-h192') : '',
    link: LINK.test(line(url)) ? line(url) : 'https://music.youtube.com',
  }
}

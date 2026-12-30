import { current } from './_song.ts'

export async function GET() {
  const song = await current()
  return new Response(null, {
    status: 302,
    headers: { Location: song?.link ?? 'https://music.youtube.com', 'Cache-Control': 'no-store' },
  })
}

import { getCache } from '@vercel/functions'
import type { Song } from '../src/core/music.ts'

export type Kept = Song & { picture: string }

const KEY = 'song'
const MONTH = 60 * 60 * 24 * 30

export const current = async () => ((await getCache().get(KEY)) ?? undefined) as Kept | undefined

export const keep = (song: Kept) => getCache().set(KEY, song, { ttl: MONTH })

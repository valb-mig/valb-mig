import assert from 'node:assert/strict'
import { test } from 'node:test'
import { playing } from '../src/core/music.ts'
import { clip, measure } from '../src/core/text.ts'
import { music } from '../src/ui/music.ts'
import { render } from '../src/ui/svg.ts'
import { themes } from '../src/ui/theme.ts'

const song = { state: 'playing', title: 'A & B', artist: 'C', cover: 'https://yt3.googleusercontent.com/x=w544-h544-l90-rj', url: 'https://music.youtube.com/watch?v=Y1gswBe-DjM' }

test('only a playing song counts', () => {
  assert.equal(playing({ ...song, state: 'paused' }), undefined)
  assert.equal(playing({ ...song, state: 'stopped' }), undefined)
  assert.equal(playing({ ...song, title: ' ' }), undefined)
  assert.equal(playing(null), undefined)
  assert.equal(playing(song)?.cover, 'https://yt3.googleusercontent.com/x=w192-h192-l90-rj')
})

test('addresses outside the music service are dropped', () => {
  const odd = playing({ ...song, cover: 'https://169.254.169.254/x', url: 'javascript:alert(1)' })
  assert.equal(odd?.cover, '')
  assert.equal(odd?.link, 'https://music.youtube.com')
})

test('a long title is clipped to the room', () => {
  const short = clip('word '.repeat(30), 20, 200, 'bold')
  assert.ok(short.endsWith('…') && measure(short, 20, 'bold') <= 200)
})

test('the strip escapes the title', () => {
  for (const kind of ['wide', 'narrow'] as const)
    assert.match(render(music({ ...playing(song)!, picture: '' }, kind), themes[0]!), /A &amp; B/)
})

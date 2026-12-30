import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readme } from '../src/ui/readme.ts'
import { render } from '../src/ui/svg.ts'
import { themes } from '../src/ui/theme.ts'

const frame = { x: 10, y: 0, width: 20, height: 5, art: () => '<g/>' }

test('a piece without a phone version falls back to the blank image', () => {
  const html = readme('base', [[[{ id: 'a', alt: 'A "b"', link: 'https://x', wide: frame }]]])
  assert.match(html, /\(max-width: 1011px\)" srcset="base\/blank\.svg"/)
  assert.match(html, /alt="A &quot;b&quot;"/)
  assert.match(html, /1\.52x/)
})

test('a slice is moved so that it starts at zero', () => {
  assert.match(render(frame, themes[0]!), /viewBox="0 0 20 5".*translate\(-10 0\)/)
})

test('a live piece carries the scale in the address', () => {
  const html = readme('base', [[[{ id: 'm', alt: 'm', link: 'https://x', live: 'https://y/music' }]]])
  assert.match(html, /srcset="https:\/\/y\/music\?size=narrow&amp;theme=light&amp;shrink=1\.12"/)
  assert.doesNotMatch(html, /\dx"/)
})

import assert from 'node:assert/strict'
import { test } from 'node:test'
import { arrange, rows, slots } from '../src/core/bento.ts'
import { career } from '../src/core/career.ts'
import { curve, weeks } from '../src/core/curve.ts'
import { ranking, sentence, used } from '../src/core/language.ts'
import type { Project } from '../src/core/port.ts'
import { brief, measure, wrap } from '../src/core/text.ts'

const day = (s: string) => new Date(`${s}T12:00:00Z`)
const repo = (name: string, languages: Record<string, number>) => ({ name, owner: 'o', languages })
const project = (slug: string, shots: string[]): Project => ({ slug, name: slug, text: '', link: '', shots, repos: [] })

test('career counts full years and the days after the last anniversary', () => {
  assert.equal(career(day('2022-08-28'), day('2026-12-30')), '4 years and 124 days')
  assert.equal(career(day('2022-08-28'), day('2026-08-28')), '4 years and 0 days')
  assert.equal(career(day('2022-08-28'), day('2026-08-27')), '3 years and 364 days')
  assert.equal(career(day('2022-08-28'), day('2023-08-29')), '1 year and 1 day')
})

test('weeks sum the last 364 days in sevens', () => {
  const sums = weeks([99, ...Array(364).fill(1)])
  assert.equal(sums.length, 52)
  assert.deepEqual(new Set(sums), new Set([7]))
})

test('curve stays inside the box', () => {
  const ys = [...curve([0, 9, 0, 3, 3, 12], 100, 50).path.matchAll(/[\d.]+ ([\d.]+)/g)].map((m) => Number(m[1]))
  assert.ok(ys.every((y) => y >= 0 && y <= 50))
})

test('ranking uses the main language and skips the ones without an icon', () => {
  const shares = ranking([repo('a', { TypeScript: 9, Rust: 1 }), repo('b', { Rust: 5 }), repo('c', { Rust: 1 }), repo('d', { HTML: 8, PHP: 2 }), repo('e', {})])
  assert.deepEqual(shares.map((s) => [s.name, s.count]), [['Rust', 2], ['TypeScript', 1]])
})

test('used drops languages below the floor', () => {
  assert.deepEqual(used([repo('a', { TypeScript: 90, CSS: 50, Rust: 10, Python: 1 })]), ['TypeScript', 'Rust'])
})

test('sentence reads as text', () => {
  const share = (name: 'PHP' | 'Rust' | 'Kotlin' | 'Java' | 'TypeScript', count: number) => ({ name, count, bytes: 0 })
  const read = (shares: Parameters<typeof sentence>[0]) =>
    sentence(shares).map((w) => ('text' in w ? w.text : w.share.name + w.tail)).join(' ')
  assert.equal(
    read([share('TypeScript', 9), share('PHP', 5), share('Rust', 4), share('Kotlin', 2), share('Java', 1)]),
    'Mostly TypeScript, then PHP and Rust, some Kotlin, and a bit of Java.',
  )
  assert.equal(read([share('PHP', 2)]), 'Mostly PHP.')
})

test('text wraps inside the room and brief stops at the colon', () => {
  const lines = wrap('one two three four five six', 13, 60)
  assert.ok(lines.length > 1 && lines.every((l) => measure(l, 13) <= 60))
  assert.equal(brief('A tool: with details.'), 'A tool.')
  assert.equal(brief('A tool.'), 'A tool.')
})

test('projects without images take the small slots', () => {
  const all = ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map((s) => project(s, s === 'b' || s === 'g' ? [] : ['x']))
  const small = arrange(all).filter((c) => c.slot.shape === 'low').map((c) => c.project.slug)
  assert.deepEqual(small.toSorted(), ['b', 'g'])
  assert.equal(new Set(arrange(all).map((c) => c.project.slug)).size, 7)
  assert.equal(new Set(arrange(all.map((p) => ({ ...p, shots: ['x'] }))).map((c) => c.project.slug)).size, 7)
  assert.throws(() => arrange(all.slice(1)))
})

test('bento rows cover every slot without gaps', () => {
  for (const { cuts } of rows) {
    assert.equal(cuts[0]![1], 0)
    assert.equal(cuts.at(-1)![2], 846)
    for (const [i, cut] of cuts.entries()) if (i) assert.equal(cut[1], cuts[i - 1]![2])
  }
  assert.deepEqual(new Set(rows.flatMap((r) => r.cuts.map((c) => c[0]))), new Set(slots.keys()))
})

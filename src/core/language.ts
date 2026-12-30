import catalog from '../data/languages.json' with { type: 'json' }
import type { Repo } from './port.ts'

export type Language = keyof typeof catalog
export type Share = { name: Language; count: number; bytes: number }

const known = (name: string): name is Language => name in catalog

const main = (repo: Repo) => Object.entries(repo.languages).sort((a, b) => b[1] - a[1])[0]?.[0]

export function ranking(repos: Repo[]): Share[] {
  const shares = new Map<Language, Share>()
  for (const repo of repos) {
    const name = main(repo)
    if (!name || !known(name)) continue
    const share = shares.get(name) ?? { name, count: 0, bytes: 0 }
    share.count += 1
    share.bytes += Object.values(repo.languages).reduce((a, b) => a + b, 0)
    shares.set(name, share)
  }
  return [...shares.values()].sort((a, b) => b.count - a.count || b.bytes - a.bytes)
}

export function used(repos: Repo[], floor = 0.05): Language[] {
  const total: Record<string, number> = {}
  for (const repo of repos)
    for (const [name, bytes] of Object.entries(repo.languages)) total[name] = (total[name] ?? 0) + bytes
  const sum = Object.values(total).reduce((a, b) => a + b, 0)
  return Object.entries(total)
    .sort((a, b) => b[1] - a[1])
    .filter(([, bytes]) => bytes / sum >= floor)
    .map(([name]) => name)
    .filter(known)
}

export type Word = { text: string } | { share: Share; tail: string }

export function sentence(shares: Share[]): Word[] {
  const [first, ...rest] = shares
  const tiers = [
    { lead: ['Mostly'], shares: first ? [first] : [] },
    { lead: ['then'], shares: rest.filter((s) => s.count >= 4) },
    { lead: ['some'], shares: rest.filter((s) => s.count > 1 && s.count < 4) },
    { lead: ['and', 'a', 'bit', 'of'], shares: rest.filter((s) => s.count === 1) },
  ].filter((t) => t.shares.length)
  return tiers.flatMap(({ lead, shares: group }, t) => [
    ...lead.map((text) => ({ text })),
    ...group.flatMap((share, i): Word[] => {
      const left = group.length - 1 - i
      const tail = left > 1 ? ',' : left === 1 ? '' : t === tiers.length - 1 ? '.' : ','
      return left === 0 && group.length > 1 ? [{ text: 'and' }, { share, tail }] : [{ share, tail }]
    }),
  ])
}

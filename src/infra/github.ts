import type { Activity } from '../core/port.ts'
import { get, json } from './http.ts'

export class Github implements Activity {
  readonly #user: string
  readonly #init: RequestInit

  constructor(user: string, token?: string) {
    this.#user = user
    this.#init = { headers: { Accept: 'application/vnd.github+json', ...(token && { Authorization: `Bearer ${token}` }) } }
  }

  async first() {
    const query = new URLSearchParams({ q: `author:${this.#user}`, sort: 'author-date', order: 'asc', per_page: '1' })
    const { items } = await json<{ items: { commit: { author: { date: string } } }[] }>(
      `https://api.github.com/search/commits?${query}`,
      this.#init,
    )
    if (!items[0]) throw new Error('no commits found')
    return new Date(items[0].commit.author.date)
  }

  async days() {
    const html = await (await get(`https://github.com/users/${this.#user}/contributions`)).text()
    const dates = new Map([...html.matchAll(/data-date="([\d-]+)" id="([\w-]+)"/g)].map((m) => [m[2]!, m[1]!]))
    const days = [...html.matchAll(/<tool-tip[^>]* for="([\w-]+)"[^>]*>([\d,]+|No) contribution/g)]
      .flatMap((m) => (dates.has(m[1]!) ? [{ date: dates.get(m[1]!)!, count: Number(m[2]!.replaceAll(',', '')) || 0 }] : []))
      .sort((a, b) => a.date.localeCompare(b.date))
    if (days.length < 364) throw new Error(`only ${days.length} days in the calendar`)
    return days.map((d) => d.count)
  }
}

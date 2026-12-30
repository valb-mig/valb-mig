import type { Cortex as Port, Profile, Project, Repo } from '../core/port.ts'
import { json } from './http.ts'

type RawRepo = {
  name: string
  org?: string
  visibility?: string
  github?: { languages?: Record<string, number> }
}

type RawProject = {
  slug: string
  name: string
  tagline: { en: string }
  links?: Record<string, string>
  repos: RawRepo[]
  assets: { icon?: string; cover?: string; shots: string[] }
}

export class Cortex implements Port {
  readonly #base: string
  readonly #owner: string

  constructor(base: string, owner: string) {
    this.#base = base
    this.#owner = owner
  }

  profile() {
    return json<Profile>(`${this.#base}/me.json`)
  }

  async featured() {
    return (await json<RawProject[]>(`${this.#base}/featured.json`)).map((raw) => this.#project(raw))
  }

  async project(slug: string) {
    return this.#project(await json<RawProject>(`${this.#base}/projects/${slug}.json`))
  }

  async repos() {
    return (await json<RawRepo[]>(`${this.#base}/repos.json`))
      .map((raw) => this.#repo(raw))
      .filter((repo) => repo.name !== repo.owner)
  }

  #repo(raw: RawRepo): Repo {
    return { name: raw.name, owner: raw.org ?? this.#owner, languages: raw.github?.languages ?? {} }
  }

  #project(raw: RawProject): Project {
    const repos = raw.repos.filter((r) => r.visibility === 'public').map((r) => this.#repo(r))
    const [first] = repos
    const link = raw.links?.['site'] ?? (first && `https://github.com/${first.owner}/${first.name}`)
    if (!link) throw new Error(`${raw.slug} has no public link`)
    const { icon, cover, shots } = raw.assets
    return {
      slug: raw.slug,
      name: raw.name,
      text: raw.tagline.en,
      link,
      ...(icon && { icon }),
      shots: shots.length ? shots : cover ? [cover] : [],
      repos,
    }
  }
}

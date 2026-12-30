import { execFile } from 'node:child_process'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { extname, join } from 'node:path'
import { promisify } from 'node:util'
import type { Crop, Raster } from '../core/port.ts'
import { get } from './http.ts'

const run = promisify(execFile)
const uri = (type: string, data: Buffer) => `data:image/${type};base64,${data.toString('base64')}`

const area = ({ x, y, width, height }: Crop) =>
  `${Math.round(width)}x${Math.round(height)}+${Math.round(x)}+${Math.round(y)}`

export class Magick implements Raster, AsyncDisposable {
  readonly #dir: string
  readonly #files = new Map<string, Promise<string>>()

  private constructor(dir: string) {
    this.#dir = dir
  }

  static async open() {
    return new Magick(await mkdtemp(join(tmpdir(), 'profile-')))
  }

  async [Symbol.asyncDispose]() {
    await rm(this.#dir, { recursive: true, force: true })
  }

  async size(url: string) {
    const { stdout } = await run('identify', ['-format', '%w %h', `${await this.#local(url)}[0]`])
    const [width = 0, height = 0] = stdout.split(' ').map(Number)
    return { width, height }
  }

  cut(url: string, crop: Crop, width: number) {
    return this.#webp(url, ['-crop', area(crop), '+repage', '-resize', `${Math.round(width)}x>`, '-quality', '80'])
  }

  haze(url: string, crop: Crop) {
    return this.#webp(url, ['-crop', area(crop), '+repage', '-resize', '96x', '-blur', '0x7', '-modulate', '100,150', '-quality', '85'])
  }

  async icon(url: string) {
    const file = await this.#local(url)
    if (extname(file) === '.svg') return uri('svg+xml', await readFile(file))
    return this.#webp(url, ['-resize', '128x128', '-quality', '90'])
  }

  async #webp(url: string, args: string[]) {
    const { stdout } = await run('convert', [`${await this.#local(url)}[0]`, ...args, '-strip', 'webp:-'], {
      encoding: 'buffer',
      maxBuffer: 2 ** 26,
    })
    return uri('webp', stdout)
  }

  #local(url: string) {
    const kept = this.#files.get(url)
    if (kept) return kept
    const file = this.#fetch(url, join(this.#dir, `${this.#files.size}${extname(url)}`))
    this.#files.set(url, file)
    return file
  }

  async #fetch(url: string, path: string) {
    if (!url.startsWith('http')) return url
    await writeFile(path, Buffer.from(await (await get(url)).arrayBuffer()))
    return path
  }
}

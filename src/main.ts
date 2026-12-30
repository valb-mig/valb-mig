import { mkdir, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { career } from './core/career.ts'
import { ranking, used } from './core/language.ts'
import { local, today } from './core/season.ts'
import { Cortex } from './infra/cortex.ts'
import { Github } from './infra/github.ts'
import { Magick } from './infra/magick.ts'
import { birthday, cortex, images, live, looks, tools as kit, user } from './profile.ts'
import { bento } from './ui/bento.ts'
import { chart } from './ui/chart.ts'
import { LIFT, person } from './ui/person.ts'
import { readme } from './ui/readme.ts'
import { decor } from './ui/season/decor.ts'
import { sentence } from './ui/sentence.ts'
import { more, stack } from './ui/stack.ts'
import { type Piece, render } from './ui/svg.ts'
import { themes } from './ui/theme.ts'
import { tools } from './ui/tools.ts'

const WIDE = 846
const NARROW = 308
const OUT = 'dist'

await using raster = await Magick.open()
const source = new Cortex(cortex, user)
const github = new Github(user, process.env['GITHUB_TOKEN'])

const [me, featured, repos, first, days, apps] = await Promise.all([
  source.profile(),
  source.featured(),
  source.repos(),
  github.first(),
  github.days(),
  Promise.all(kit.apps.map((slug) => source.project(slug))),
])

const home = `https://github.com/${user}`
const [star, ...others] = featured
if (!star) throw new Error('nothing featured')

const photo = await raster.cut('assets/photo.jpg', { x: 0, y: 0, width: 350, height: 350 }, 264)
const day = process.env['TODAY'] ? new Date(`${process.env['TODAY']}T00:00:00Z`) : local(new Date())
const started = local(first)
const dress = decor(today(day, { first: started, birthday }), day.getUTCFullYear() - started.getUTCFullYear())
const who = { name: me.name, time: career(started, day), photo, ...(dress.hat && { hat: dress.hat }) }
const shares = ranking(repos)
const kept = await Promise.all(
  [kit.claude, ...apps].map(async ({ slug, name, link, icon }) => ({
    slug,
    name,
    link,
    icon: icon ? await raster.icon(icon) : '',
    bare: slug === 'dumb.db',
  })),
)

const whole = (id: string, alt: string, link: string, wide: Piece['wide'], narrow: Piece['narrow']): Piece => ({
  id,
  alt,
  link,
  ...(wide && { wide }),
  ...(narrow && { narrow }),
})

const blocks: Piece[][][] = [
  [
    [
      whole('person', `${me.name}: ${who.time} as a software developer`, me.links['linkedin'] ?? home, person(who, 'wide', 479, 92), person(who, 'narrow', NARROW, 78)),
      ...tools(kept, { wide: 92, narrow: 80 }, dress.hat ? LIFT : 0),
    ],
  ],
  [[whole('chart', 'Contributions in the last year', home, chart(days, 'wide', WIDE, dress), chart(days, 'narrow', NARROW, dress))]],
  [[{ id: 'music', alt: 'Listening to', link: `${live}/song`, live: `${live}/music` }]],
  [
    [
      whole(
        'languages',
        `Languages: ${shares.map((s) => `${s.name} ${s.count}`).join(', ')}`,
        `${home}?tab=repositories`,
        sentence(shares, 'wide', WIDE),
        sentence(shares, 'narrow', NARROW),
      ),
    ],
  ],
  [
    [
      whole(
        'star',
        `${star.name}: ${star.text}`,
        star.link,
        await stack(star, used(star.repos), raster, 'wide', WIDE),
        await stack(star, used(star.repos), raster, 'narrow', NARROW),
      ),
    ],
  ],
  [[whole('more', 'And there is more', `${home}?tab=repositories`, more('wide', WIDE), more('narrow', NARROW))]],
  await bento(others, looks, raster, NARROW - 2),
]

await rm(OUT, { recursive: true, force: true })
const save = async (path: string, body: string) => {
  await mkdir(dirname(join(OUT, path)), { recursive: true })
  await writeFile(join(OUT, path), body)
}

await save('vercel.json', '{ "git": { "deploymentEnabled": false } }\n')
await save('blank.svg', '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>\n')
for (const piece of blocks.flat(2))
  for (const theme of themes)
    for (const kind of ['wide', 'narrow'] as const) {
      const frame = piece[kind]
      if (frame) await save(`${theme.name}/${kind}/${piece.id}.svg`, render(frame, theme))
    }
await writeFile('README.md', readme(process.env['IMAGES'] ?? images, blocks))

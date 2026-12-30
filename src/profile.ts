import type { Look } from './ui/card.ts'

export const user = 'valb-mig'
export const cortex = 'https://valb-mig.github.io/cortex.public'
export const images = 'https://raw.githubusercontent.com/valb-mig/valb-mig/output'

export const live = 'https://valb-mig.vercel.app/api'

export const birthday = { month: 5, day: 7 }

export const tools = {
  apps: ['about', 'dumb.db', 'mindblow', 'mocha'],
  claude: { slug: 'claude', name: 'Claude Code', link: 'https://claude.com/claude-code', icon: 'assets/claude.svg' },
}

export const looks: Record<string, Look> = {
  mindblow: { back: '02-board', zoom: 1.5, focus: [0.36, 0.42] },
  gruvi: { back: '02-player', zoom: 1.25, focus: [0.12, 0.4] },
  'aco.personal': { zoom: 1.7, focus: [0.96, 0.5] },
  mocha: { back: '04-paleta', front: '02-ideias', zoom: 1.35, focus: [0.1, 0.96] },
  'passa-la': { back: '02-busca', zoom: 1.35, focus: [1, 0.45] },
}

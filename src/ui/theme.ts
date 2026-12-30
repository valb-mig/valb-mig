export type Name = 'dark' | 'light'

export type Theme = {
  name: Name
  canvas: string
  surface: string
  border: string
  text: string
  muted: string
  green: string
  veil: number
  glass: number
}

export const themes: Theme[] = [
  {
    name: 'dark',
    canvas: '#0d1117',
    surface: '#151b23',
    border: '#3d444d',
    text: '#f0f6fc',
    muted: '#9198a1',
    green: '#3fb950',
    veil: 0.38,
    glass: 0.86,
  },
  {
    name: 'light',
    canvas: '#ffffff',
    surface: '#f6f8fa',
    border: '#d1d9e0',
    text: '#1f2328',
    muted: '#59636e',
    green: '#1a7f37',
    veil: 0.1,
    glass: 0.91,
  },
]

const channels = (hex: string) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16))

export function mix(a: string, b: string, share: number) {
  const other = channels(b)
  return `#${channels(a)
    .map((v, i) => Math.round(v * share + other[i]! * (1 - share)).toString(16).padStart(2, '0'))
    .join('')}`
}

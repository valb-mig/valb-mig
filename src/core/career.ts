const DAY = 86_400_000

const plural = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'}`

export function career(first: Date, now: Date) {
  const years = now.getUTCFullYear() - first.getUTCFullYear()
  const anniversary = (n: number) => Date.UTC(first.getUTCFullYear() + n, first.getUTCMonth(), first.getUTCDate())
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  const full = anniversary(years) > today ? years - 1 : years
  return `${plural(full, 'year')} and ${plural((today - anniversary(full)) / DAY, 'day')}`
}

export function weeks(days: number[]) {
  const year = days.slice(-364)
  return Array.from({ length: Math.floor(year.length / 7) }, (_, i) =>
    year.slice(i * 7, i * 7 + 7).reduce((a, b) => a + b, 0),
  )
}

const n = (v: number) => Number(v.toFixed(1))

export function curve(values: number[], width: number, height: number, inset = 4) {
  const step = width / (values.length - 1)
  const top = Math.max(...values, 1)
  const ys = values.map((v) => height - inset - (v / top) * (height - inset * 2))
  const slopes = ys.slice(1).map((y, i) => (y - ys[i]!) / step)
  const tangents = ys.map((_, i) => {
    const before = slopes[i - 1]
    const after = slopes[i]
    if (before === undefined || after === undefined) return before ?? after ?? 0
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after)
  })
  const path = ys.slice(1).reduce((d, y, i) => {
    const x = i * step
    const third = step / 3
    return `${d}C${n(x + third)} ${n(ys[i]! + tangents[i]! * third)} ${n(x + step - third)} ${n(y - tangents[i + 1]! * third)} ${n(x + step)} ${n(y)}`
  }, `M0 ${n(ys[0]!)}`)
  return { path, end: n(ys.at(-1)!), spots: ys.map((y, i) => ({ x: n(i * step), y: n(y) })) }
}

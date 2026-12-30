export type Season = 'newyear' | 'carnival' | 'easter' | 'june' | 'code' | 'coder' | 'halloween' | 'christmas'
export type Today = { season?: Season; birthday: boolean; greeting?: string }
export type Dates = { first: Date; birthday: { month: number; day: number } }

const DAY = 86_400_000
const at = (year: number, month: number, day: number) => Date.UTC(year, month - 1, day)

export function easter(year: number) {
  const golden = year % 19
  const century = Math.floor(year / 100)
  const rest = year % 100
  const leap = Math.floor(century / 4)
  const lunar = Math.floor((century - Math.floor((century + 8) / 25) + 1) / 3)
  const epact = (19 * golden + century - leap - lunar + 15) % 30
  const sunday = (32 + 2 * (century % 4) + 2 * Math.floor(rest / 4) - epact - (rest % 4)) % 7
  const shift = epact + sunday - 7 * Math.floor((golden + 11 * epact + 22 * sunday) / 451) + 114
  return at(year, Math.floor(shift / 31), (shift % 31) + 1)
}

export const local = (now: Date) => new Date(`${now.toLocaleDateString('sv-SE', { timeZone: 'America/Recife' })}T00:00:00Z`)

type Span = { season: Season; from: number; to: number; greeting: string }

const once = (season: Season, day: number, greeting: string): Span => ({ season, from: day, to: day, greeting })

function spans(year: number, first: Date): Span[] {
  const sunday = easter(year)
  const years = year - first.getUTCFullYear()
  return [
    { season: 'newyear', from: at(year, 1, 1), to: at(year, 1, 2), greeting: `happy ${year}` },
    { season: 'carnival', from: sunday - 50 * DAY, to: sunday - 46 * DAY, greeting: 'bom carnaval' },
    { season: 'easter', from: sunday - 2 * DAY, to: sunday, greeting: 'happy easter' },
    { season: 'june', from: at(year, 6, 1), to: at(year, 6, 29), greeting: 'viva são joão' },
    ...(years > 0
      ? [once('code', at(year, first.getUTCMonth() + 1, first.getUTCDate()), `${years} year${years === 1 ? '' : 's'} of code`)]
      : []),
    once('coder', at(year, 1, 256), 'day 256'),
    once('halloween', at(year, 10, 31), 'boo!'),
    { season: 'christmas', from: at(year, 12, 1), to: at(year, 12, 26), greeting: 'merry christmas' },
    { season: 'newyear', from: at(year, 12, 27), to: at(year, 12, 31), greeting: `happy ${year + 1}` },
  ]
}

export function today(day: Date, { first, birthday }: Dates): Today {
  const span = spans(day.getUTCFullYear(), first).find((s) => +day >= s.from && +day <= s.to)
  return {
    birthday: day.getUTCMonth() + 1 === birthday.month && day.getUTCDate() === birthday.day,
    ...(span && { season: span.season, greeting: span.greeting }),
  }
}

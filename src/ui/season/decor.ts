import type { Season, Today } from '../../core/season.ts'
import { birthday } from './birthday.ts'
import { carnival } from './carnival.ts'
import { christmas } from './christmas.ts'
import { code } from './code.ts'
import { coder } from './coder.ts'
import { easter } from './easter.ts'
import { halloween } from './halloween.ts'
import { june } from './june.ts'
import type { Decor } from './kit.ts'
import { newyear } from './newyear.ts'

export function decor(today: Today, years: number): Decor & { greeting?: string } {
  const all: Record<Season, Decor> = { newyear, carnival, easter, june, code: code(years), coder, halloween, christmas }
  return {
    ...(today.season && all[today.season]),
    ...(today.birthday && birthday),
    ...(today.greeting && { greeting: today.greeting }),
  }
}

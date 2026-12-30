import assert from 'node:assert/strict'
import { test } from 'node:test'
import { easter, local, today } from '../src/core/season.ts'

const dates = { first: new Date('2022-08-28T00:00:00Z'), birthday: { month: 5, day: 7 } }
const on = (day: string, set = dates) => today(new Date(`${day}T00:00:00Z`), set)
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10)

test('easter falls on the known sundays', () => {
  assert.deepEqual([2024, 2025, 2026, 2027, 2028, 2038].map((y) => iso(easter(y))), ['2024-03-31', '2025-04-20', '2026-04-05', '2027-03-28', '2028-04-16', '2038-04-25'])
})

test('each season starts and ends on its day', () => {
  const edges: [string, string | undefined][] = [
    ['2026-12-26', 'christmas'], ['2026-12-27', 'newyear'], ['2027-01-02', 'newyear'], ['2027-01-03', undefined],
    ['2027-02-05', undefined], ['2027-02-06', 'carnival'], ['2027-02-10', 'carnival'], ['2027-02-11', undefined],
    ['2027-03-25', undefined], ['2027-03-26', 'easter'], ['2027-03-28', 'easter'], ['2027-03-29', undefined],
    ['2027-05-31', undefined], ['2027-06-01', 'june'], ['2027-06-29', 'june'], ['2027-06-30', undefined],
    ['2027-08-27', undefined], ['2027-08-28', 'code'], ['2027-08-29', undefined],
    ['2027-09-13', 'coder'], ['2028-09-12', 'coder'], ['2028-09-13', undefined],
    ['2027-10-31', 'halloween'], ['2027-11-30', undefined], ['2027-12-01', 'christmas'],
  ]
  for (const [day, season] of edges) assert.equal(on(day).season, season, day)
})

test('greetings follow the year', () => {
  assert.equal(on('2026-12-31').greeting, 'happy 2027')
  assert.equal(on('2027-01-01').greeting, 'happy 2027')
  assert.equal(on('2027-08-28').greeting, '5 years of code')
  assert.equal(on('2023-08-28').greeting, '1 year of code')
  assert.equal(on('2022-08-28').season, undefined)
})

test('the birthday lives along with a season', () => {
  assert.deepEqual(on('2027-05-07'), { birthday: true })
  assert.deepEqual(on('2027-06-24', { ...dates, birthday: { month: 6, day: 24 } }), { birthday: true, season: 'june', greeting: 'viva são joão' })
})

test('the day turns at midnight in Recife', () => {
  assert.equal(iso(+local(new Date('2027-01-01T02:59:00Z'))), '2026-12-31')
  assert.equal(iso(+local(new Date('2027-01-01T03:01:00Z'))), '2027-01-01')
})

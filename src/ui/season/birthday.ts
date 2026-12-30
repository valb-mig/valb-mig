import { type Decor, fill, ink, line } from './kit.ts'

const dot = (x: number, y: number, color: string) => `<circle cx="${x}" cy="${y}" r="2.2" fill="${color}"/>`

export const birthday: Decor = {
  hat: () =>
    `<g transform="translate(44 10) rotate(-10) scale(.82)">${fill('M-19 2C-12 6 12 6 19 2L1 -40Z', ink.violet)}${line('M-13 -11C-6 -7 6 -8 12 -13M-7.5 -24C-3 -21 3 -22 6.5 -26', ink.gold, 3.6)}${dot(-3, -3, ink.pink)}${dot(8, -3, ink.blue)}${dot(0, -16, ink.pink)}${line('M1 -40L-6 -49M1 -40L1 -52M1 -40L9 -48', ink.gold, 2.6)}</g>`,
}

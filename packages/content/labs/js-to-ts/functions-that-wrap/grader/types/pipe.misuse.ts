import { pipe } from '../src/wrap.ts'

const half = (pence: number): number => pence / 2
const priceText = (pence: number): string => `${pence}p`
const isShort = (text: string): boolean => text.length < 5

// @ts-expect-error: the second function takes text, and the first gives a number
pipe(half, isShort)
// @ts-expect-error: the first function takes a number, so text is refused
pipe(half, priceText)('900')
// @ts-expect-error: the last function gives text, so the answer is not a number
const asNumber: number = pipe(half, priceText)(900)

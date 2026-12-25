import { pipe } from '../src/wrap.ts'

const half = (pence: number): number => pence / 2
const priceText = (pence: number): string => `${pence}p`
const isShort = (text: string): boolean => text.length < 5

// A price goes in and text comes out
const label: string = pipe(half, priceText)(900)
// What comes back is a function like any other, so it can be piped again
const halfPrice = pipe(half, priceText)
const fits: boolean = pipe(halfPrice, isShort)(900)

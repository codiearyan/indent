import { labelAll } from '../src/offers.ts'

// @ts-expect-error: a style that gives back a number does not make a label
labelAll(['Smoky Lapsang'], (blend) => blend.length)
// @ts-expect-error: a style that wants a number does not fit a blend
labelAll(['Smoky Lapsang'], (grams: number) => `${grams} g`)
// @ts-expect-error: text is not a function
labelAll(['Smoky Lapsang'], 'upper')
// @ts-expect-error: a blend is text, not a number
labelAll([100], (blend) => 'tea')
// @ts-expect-error: the labels are a list of text, so they are not a list of numbers
const asNumbers: number[] = labelAll(['Smoky Lapsang'], (blend) => blend)

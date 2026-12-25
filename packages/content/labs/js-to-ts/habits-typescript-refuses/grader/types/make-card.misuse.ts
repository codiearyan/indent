import { makeCard, type Card, type Telescope } from '../src/habits.ts'

declare const telescope: Telescope
// @ts-expect-error: a card without a size is not finished
const half: Card = { title: 'Little Owl', note: '' }
// @ts-expect-error: some cards have no note, so it cannot be used without a check
makeCard(telescope).note.toUpperCase()
// @ts-expect-error: a card has no property called tittle
makeCard(telescope).tittle
// @ts-expect-error: a name by itself is not a telescope
makeCard('Little Owl')

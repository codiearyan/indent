import { makeCard, type Card, type Telescope } from '../src/habits.ts'

declare const telescope: Telescope
// A telescope gives a card
const card: Card = makeCard(telescope)
// The title and the size are text
const top: string = card.title + card.size
// The note is text, or missing
const note: string | undefined = card.note

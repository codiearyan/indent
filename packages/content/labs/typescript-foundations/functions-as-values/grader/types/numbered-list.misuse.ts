import { numbered } from '../src/offers.ts'

// @ts-expect-error: a style that gives back the place, a number, is refused
numbered(['Frost Sencha'], (line, place) => place)
// @ts-expect-error: a style that wants a number for its line is refused
numbered(['Frost Sencha'], (line: number) => 'tea')
// @ts-expect-error: a style that wants its place as text is refused
numbered(['Frost Sencha'], (line: string, place: string) => line)
// @ts-expect-error: a style gets two values, so one that needs a third is refused
numbered(['Frost Sencha'], (line: string, place: number, total: number) => line)

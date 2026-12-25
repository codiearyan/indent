import { pluck } from '../src/fields.ts'

type Telescope = { id: string; name: string; apertureMm: number; mount?: string }
const telescopes: Telescope[] = [{ id: 'T-1', name: 'Old Brass', apertureMm: 200 }]

// @ts-expect-error: a field the telescopes do not have is refused
pluck(telescopes, 'nmae')
// @ts-expect-error: plucked names are text, so they are not numbers
const asNumbers: number[] = pluck(telescopes, 'name')
// @ts-expect-error: a field that may be missing does not always give text
const always: string[] = pluck(telescopes, 'mount')

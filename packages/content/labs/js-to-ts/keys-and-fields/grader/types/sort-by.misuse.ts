import { sortBy } from '../src/fields.ts'

type Telescope = { id: string; name: string; apertureMm: number; lenses: string[]; mount?: string }
const telescopes: Telescope[] = [{ id: 'T-1', name: 'Old Brass', apertureMm: 200, lenses: ['wide'] }]

// @ts-expect-error: a field the telescopes do not have is refused
sortBy(telescopes, 'weight')
// @ts-expect-error: a field that holds a list is refused
sortBy(telescopes, 'lenses')
// @ts-expect-error: a field that may be missing is refused
sortBy(telescopes, 'mount')
// @ts-expect-error: sorted telescopes are still telescopes, not text
const asText: string[] = sortBy(telescopes, 'name')

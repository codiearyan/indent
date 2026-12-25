import { sortBy } from '../src/fields.ts'

type Telescope = { id: string; name: string; apertureMm: number; lenses: string[]; mount?: string }
const telescopes: Telescope[] = [{ id: 'T-1', name: 'Old Brass', apertureMm: 200, lenses: ['wide'] }]

// @ts-expect-error: the telescopes do not have this field
sortBy(telescopes, 'weight')
// @ts-expect-error: this field holds a list, which is no text and no number
sortBy(telescopes, 'lenses')
// @ts-expect-error: this field may be missing, so it does not always hold text
sortBy(telescopes, 'mount')
// @ts-expect-error: sorted telescopes are still telescopes, not text
const asText: string[] = sortBy(telescopes, 'name')

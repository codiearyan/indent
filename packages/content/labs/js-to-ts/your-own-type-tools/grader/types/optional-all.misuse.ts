import type { OptionalAll } from '../src/tools.ts'

type Telescope = { name: string; apertureMm: number }

// @ts-expect-error: a property the telescope does not have
const wrongName: OptionalAll<Telescope> = { nam: 'Old Brass' }
// @ts-expect-error: a property with a value of another type
const wrongType: OptionalAll<Telescope> = { apertureMm: '200' }

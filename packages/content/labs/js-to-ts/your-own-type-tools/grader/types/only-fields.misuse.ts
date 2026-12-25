import type { OnlyFields } from '../src/tools.ts'

type Telescope = { id: string; name: string; apertureMm: number }

// @ts-expect-error: asking for a field the telescope does not have
type WrongField = OnlyFields<Telescope, 'name' | 'colour'>
// @ts-expect-error: a value with a field that was not asked for
const tooMuch: OnlyFields<Telescope, 'name'> = { name: 'Old Brass', apertureMm: 200 }
// @ts-expect-error: a value without a field that was asked for
const tooLittle: OnlyFields<Telescope, 'id' | 'name'> = { name: 'Old Brass' }

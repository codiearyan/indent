import { omitFields } from '../src/fields.ts'

type Telescope = { id: string; name: string; apertureMm: number; mount?: string }
const telescope: Telescope = { id: 'T-1', name: 'Old Brass', apertureMm: 200 }

// @ts-expect-error: leaving out a field the telescope does not have is refused
omitFields(telescope, ['weight'])
// @ts-expect-error: a field that was left out is not there to read
omitFields(telescope, ['id']).id
// @ts-expect-error: the name that is left is text, so it is not a number
const asNumber: number = omitFields(telescope, ['id']).name

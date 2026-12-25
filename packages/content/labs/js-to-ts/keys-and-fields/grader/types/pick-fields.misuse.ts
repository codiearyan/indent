import { pickFields } from '../src/fields.ts'

type Telescope = { id: string; name: string; apertureMm: number; mount?: string }
const telescope: Telescope = { id: 'T-1', name: 'Old Brass', apertureMm: 200 }

// @ts-expect-error: the telescope does not have one of these fields
pickFields(telescope, ['name', 'weight'])
// @ts-expect-error: a field that was not picked is not there to read
pickFields(telescope, ['name']).apertureMm
// @ts-expect-error: the picked name is text, so it is not a number
const asNumber: number = pickFields(telescope, ['name']).name

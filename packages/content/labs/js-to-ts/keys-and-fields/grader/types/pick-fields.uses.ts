import { pickFields } from '../src/fields.ts'

type Telescope = { id: string; name: string; apertureMm: number; mount?: string }
const telescope: Telescope = { id: 'T-1', name: 'Old Brass', apertureMm: 200 }

const card = pickFields(telescope, ['name', 'apertureMm'])
// The picked name is text
const name: string = card.name
// The picked aperture is a number
const aperture: number = card.apertureMm
// A field that may be missing can be picked, and may still be missing
const mount: string | undefined = pickFields(telescope, ['mount']).mount

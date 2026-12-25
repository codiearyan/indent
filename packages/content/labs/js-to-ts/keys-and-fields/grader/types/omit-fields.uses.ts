import { omitFields } from '../src/fields.ts'

type Telescope = { id: string; name: string; apertureMm: number; mount?: string }
const telescope: Telescope = { id: 'T-1', name: 'Old Brass', apertureMm: 200 }

const card = omitFields(telescope, ['id', 'mount'])
// The name was not left out, so it is there as text
const name: string = card.name
// The aperture was not left out, so it is there as a number
const aperture: number = card.apertureMm

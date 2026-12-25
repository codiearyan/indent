import { pluck } from '../src/fields.ts'

type Telescope = { id: string; name: string; apertureMm: number; mount?: string }
const telescopes: Telescope[] = [{ id: 'T-1', name: 'Old Brass', apertureMm: 200 }]

// Names are text, so plucking them gives a list of text
const names: string[] = pluck(telescopes, 'name')
// Apertures are numbers, so plucking them gives a list of numbers
const apertures: number[] = pluck(telescopes, 'apertureMm')
// A field that may be missing gives a list where some may be missing
const mounts: (string | undefined)[] = pluck(telescopes, 'mount')
// A list of other things works the same way
const open: boolean[] = pluck([{ gate: 'North', open: true }], 'open')

import { sortBy } from '../src/fields.ts'

type Telescope = { id: string; name: string; apertureMm: number; lenses: string[]; mount?: string }
const telescopes: Telescope[] = [{ id: 'T-1', name: 'Old Brass', apertureMm: 200, lenses: ['wide'] }]

// Telescopes sort by a number, whatever their other fields hold
const bySize: Telescope[] = sortBy(telescopes, 'apertureMm')
// Telescopes sort by text, and each keeps all of its fields
const lenses: string[] = sortBy(telescopes, 'name')[0].lenses

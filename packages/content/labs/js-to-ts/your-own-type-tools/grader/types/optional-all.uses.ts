import type { OptionalAll } from '../src/tools.ts'
import type { Same } from './same.ts'

type Telescope = { name: string; apertureMm: number; lenses: string[] }
type WantTelescope = { name?: string; apertureMm?: number; lenses?: string[] }
type Visit = { readonly code: number; paid: boolean; note?: string }
type WantVisit = { readonly code?: number; paid?: boolean; note?: string }

// Every property of a telescope may be left out, and keeps its own type
const telescope: Same<OptionalAll<Telescope>, WantTelescope> = true

// A readonly property stays readonly, and one that was optional stays optional
const visit: Same<OptionalAll<Visit>, WantVisit> = true

// Nothing has to be there at all
const nothing: OptionalAll<Telescope> = {}

import type { OnlyFields } from '../src/tools.ts'
import type { Same } from './same.ts'

type Telescope = { readonly id: string; name: string; apertureMm: number; notes?: string }
type WantSize = { apertureMm: number }
type WantCard = { readonly id: string; notes?: string }

// One field of a telescope
const size: Same<OnlyFields<Telescope, 'apertureMm'>, WantSize> = true

// Two fields, one of them readonly and the other optional, as they were
const card: Same<OnlyFields<Telescope, 'id' | 'notes'>, WantCard> = true

// All of its fields give the telescope back
const all: Same<OnlyFields<Telescope, keyof Telescope>, Telescope> = true

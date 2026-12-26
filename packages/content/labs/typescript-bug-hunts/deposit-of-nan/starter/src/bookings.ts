import type { Kind } from './kinds.ts'

export type Booking = { id: string; group: string; kinds: Kind[] }

export const bookings: Booking[] = [
  { id: 'TH-117', group: 'Elmbridge Players', kinds: ['dress', 'dress', 'hat'] },
  { id: 'TH-118', group: 'The Attic Company', kinds: ['coat', 'mask', 'mask'] },
  { id: 'TH-119', group: 'Harrowgill School', kinds: ['hat', 'coat'] }
]

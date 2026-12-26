// Task 1 is in src/prisma/contract.prisma: the nights that are taken
// Task 2: book a stay, or say that it is taken
// Task 3: move a stay to another pitch
import { nightsOf } from './nights.ts'
import { db } from './prisma/db.ts'

type Stay = { id: number; arrives: string; nights: number; guestId: number; pitchId: number }
type Booking = { guestId: number; pitchId: number; arrives: string; nights: number }

// Task 2
export async function book(booking: Booking): Promise<{ stay: Stay } | { problem: 'taken' }> {
  throw new Error('Not implemented')
}

// Task 3
export async function move(
  stayId: number,
  pitchId: number
): Promise<{ stay: Stay } | { problem: 'taken' | 'not_found' }> {
  throw new Error('Not implemented')
}

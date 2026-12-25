// Task 1 is in src/prisma/contract.prisma: the nights that are taken
// Task 2: book a stay, or say that it is taken
// Task 3: move a stay to another pitch
import { nightsOf } from './nights.ts'
import { db } from './prisma/db.ts'

type Stay = { id: number; arrives: string; nights: number; guestId: number; pitchId: number }
type Booking = { guestId: number; pitchId: number; arrives: string; nights: number }

const isTaken = (error: unknown) => (error as { sqlState?: string }).sqlState === '23505'

// Task 2
export async function book(booking: Booking): Promise<{ stay: Stay } | { problem: 'taken' }> {
  const { pitchId, arrives, nights } = booking
  try {
    const stay = await db.transaction(async (tx) => {
      const stay = await tx.orm.public.Stay.create(booking)
      await tx.orm.public.StayNight.createAll(
        nightsOf(arrives, nights).map((night) => ({ night, pitchId, stayId: stay.id }))
      )
      return stay
    })
    return { stay }
  } catch (error) {
    if (isTaken(error)) return { problem: 'taken' }
    throw error
  }
}

// Task 3
export async function move(
  stayId: number,
  pitchId: number
): Promise<{ stay: Stay } | { problem: 'taken' | 'not_found' }> {
  try {
    const stay = await db.transaction(async (tx) => {
      const moved = await tx.orm.public.Stay.where({ id: stayId }).updateFirst({ pitchId })
      if (moved) await tx.orm.public.StayNight.where({ stayId }).updateAndCount({ pitchId })
      return moved
    })
    return stay ? { stay } : { problem: 'not_found' }
  } catch (error) {
    if (isTaken(error)) return { problem: 'taken' }
    throw error
  }
}

// Task 3: take a stay out of the diary, with its nights
import { nightsOf } from './nights.ts'
import { db } from './prisma/db.ts'

type Stay = { id: number; arrives: string; nights: number; guestId: number; pitchId: number }
type Booking = { guestId: number; pitchId: number; arrives: string; nights: number }

const isTaken = (error: unknown) => (error as { sqlState?: string }).sqlState === '23505'

/** Books the pitch for every night of the stay, or says that it is taken for one of them. */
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
export async function cancel(stayId: number): Promise<boolean> {
  return db.transaction(async (tx) => {
    await tx.orm.public.StayNight.where({ stayId }).deleteAndCount()
    const stay = await tx.orm.public.Stay.where({ id: stayId }).deleteFirst()
    return stay !== null
  })
}

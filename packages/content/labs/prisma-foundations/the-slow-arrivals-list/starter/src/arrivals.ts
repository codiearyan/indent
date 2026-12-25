// Task 1: the arrivals of one day, without a question per stay
// Task 2: the whole list, page by page
// Task 3 is in src/prisma/contract.prisma: the index for the arrivals of one day
import { db } from './prisma/db.ts'

// Task 1
export async function arrivalsOn(date: string) {
  const stays = await db.orm.public.Stay.where({ arrives: date }).all()
  const list = []
  for (const stay of stays) {
    const guest = await db.orm.public.Guest.where({ id: stay.guestId }).firstOrThrow()
    const pitch = await db.orm.public.Pitch.where({ id: stay.pitchId }).firstOrThrow()
    list.push({ guest: guest.name, pitch: pitch.name, nights: stay.nights })
  }
  return list.sort((a, b) => a.pitch.localeCompare(b.pitch))
}

// Task 2
export async function arrivalsAfter(
  after: { arrives: string; id: number } | null,
  size: number
): Promise<{ id: number; arrives: string; guest: string; pitch: string; nights: number }[]> {
  throw new Error('Not implemented')
}

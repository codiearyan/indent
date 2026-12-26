// Task 1: the arrivals of one day, without a question per stay
// Task 2: the whole list, page by page
// Task 3 is in src/prisma/contract.prisma: the index for the arrivals of one day
import { db } from './prisma/db.ts'

// Task 1
export async function arrivalsOn(date: string) {
  const stays = await db.orm.public.Stay.where({ arrives: date })
    .include('guest')
    .include('pitch')
    .orderBy((stay) => stay.pitch.name.asc())
    .all()
  return stays.map((stay) => ({
    guest: stay.guest.name,
    pitch: stay.pitch.name,
    nights: stay.nights
  }))
}

// Task 2
export async function arrivalsAfter(after: { arrives: string; id: number } | null, size: number) {
  const inOrder = db.orm.public.Stay.include('guest')
    .include('pitch')
    .orderBy([(stay) => stay.arrives.asc(), (stay) => stay.id.asc()])
  const page = await (after ? inOrder.cursor(after) : inOrder).limit(size).all()
  return page.map((stay) => ({
    id: stay.id,
    arrives: stay.arrives,
    guest: stay.guest.name,
    pitch: stay.pitch.name,
    nights: stay.nights
  }))
}

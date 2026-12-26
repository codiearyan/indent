// Task 3: take a guest out (and closePitch in src/pitches.ts)
import { db } from './prisma/db.ts'

export async function allGuests() {
  return db.orm.public.Guest.select('id', 'name', 'email')
    .orderBy((guest) => guest.id.asc())
    .all()
}

// Task 3
export async function forgetGuest(email: string): Promise<string | null> {
  const guest = await db.orm.public.Guest.where({ email }).deleteFirst()
  return guest?.name ?? null
}

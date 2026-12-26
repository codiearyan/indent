// Task 2: a guest with every stay, for the card at the desk
import { db } from './prisma/db.ts'

export async function allGuests() {
  return db.orm.public.Guest.select('id', 'name', 'email')
    .orderBy((guest) => guest.id.asc())
    .all()
}

// Task 2
export async function guestCard(email: string) {
  return db.orm.public.Guest.where({ email })
    .include('stays', (stay) =>
      stay
        .orderBy((stay) => stay.arrives.desc())
        .include('pitch', (pitch) => pitch.select('name'))
    )
    .first()
}

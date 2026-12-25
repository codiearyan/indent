// Task 2: write down one guest
// Task 3: copy the inside cover, skipping the guests you already have
import { db } from './prisma/db.ts'

export type NewGuest = { name: string; email: string; phone?: string }

// Task 2
export async function addGuest(guest: NewGuest) {
  return db.orm.public.Guest.create(guest)
}

// Task 3
export async function importGuests(list: NewGuest[]): Promise<number> {
  return db.orm.public.Guest.createAndCount(list, { onConflict: 'skip', conflictOn: ['email'] })
}

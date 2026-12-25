// Task 2: read every pitch
// Task 3: the price list for the board at the gate
import { db } from './prisma/db.ts'

// Task 2
export async function allPitches() {
  return db.orm.public.Pitch.all()
}

// Task 3
export async function priceList() {
  return db.orm.public.Pitch.select('name', 'nightPence')
    .orderBy((pitch) => pitch.nightPence.asc())
    .all()
}

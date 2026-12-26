// Task 1: change the price of one pitch
// Task 2: raise the price of a whole kind
// Task 3: take a pitch out (and forgetGuest in src/guests.ts)
import { db } from './prisma/db.ts'

export type PitchKind = 'tent' | 'van' | 'cabin'

export async function allPitches() {
  return db.orm.public.Pitch.orderBy((pitch) => pitch.id.asc()).all()
}

// Task 1
export async function setPrice(id: number, nightPence: number) {
  return db.orm.public.Pitch.where({ id }).updateFirst({ nightPence })
}

// Task 2
export async function raisePrices(kind: PitchKind, byPence: number): Promise<number> {
  return db.orm.public.Pitch.where({ kind }).updateAndCount((pitch, { fns }) => ({
    nightPence: fns.add(pitch.nightPence, byPence)
  }))
}

// Task 3
export async function closePitch(id: number): Promise<boolean> {
  const closed = await db.orm.public.Pitch.where({ id }).deleteAndCount()
  return closed > 0
}

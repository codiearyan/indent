// Task 1: one pitch by its name
// Task 2: pitches with a piece of text in their name
// Task 3: pitches that fit what a caller asks for
import { db } from './prisma/db.ts'

export async function allPitches() {
  return db.orm.public.Pitch.all()
}

// Task 1
export async function pitchNamed(name: string) {
  return db.orm.public.Pitch.where({ name }).first()
}

// Task 2
export async function searchPitches(text: string) {
  const literal = text.replace(/[\\%_]/g, '\\$&')
  return db.orm.public.Pitch.where((pitch) => pitch.name.ilike(`%${literal}%`))
    .orderBy((pitch) => pitch.name.asc())
    .all()
}

export type PitchFilters = {
  kind?: 'tent' | 'van' | 'cabin'
  maxNightPence?: number
  power?: boolean
}

// Task 3
export async function findPitches({ kind, maxNightPence, power }: PitchFilters) {
  return db.orm.public.Pitch.with((query) => kind !== undefined && query.where({ kind }))
    .with(
      (query) =>
        maxNightPence !== undefined && query.where((pitch) => pitch.nightPence.lte(maxNightPence))
    )
    .with((query) => power !== undefined && query.where({ power }))
    .orderBy([(pitch) => pitch.nightPence.asc(), (pitch) => pitch.name.asc()])
    .all()
}

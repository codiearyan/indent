import { db } from './prisma/db.ts'

export type PitchFilters = {
  kind?: 'tent' | 'van' | 'cabin'
  maxNightPence?: number
  power?: boolean
}

/** The pitches that fit every filter that is given, the cheapest first. */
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

export async function pitchById(id: number) {
  return db.orm.public.Pitch.where({ id }).first()
}

// Task 1: one pitch by its name
// Task 2: pitches with a piece of text in their name
// Task 3: pitches that fit what a caller asks for
import { db } from './prisma/db.ts'

export async function allPitches() {
  return db.orm.public.Pitch.all()
}

// Task 1
export async function pitchNamed(name: string) {
  throw new Error('Not implemented')
}

// Task 2
export async function searchPitches(text: string) {
  throw new Error('Not implemented')
}

export type PitchFilters = {
  kind?: 'tent' | 'van' | 'cabin'
  maxNightPence?: number
  power?: boolean
}

// Task 3
export async function findPitches(filters: PitchFilters) {
  throw new Error('Not implemented')
}

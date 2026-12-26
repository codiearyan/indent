// Task 1: how many stays and how many nights
// Task 2: the nights of every pitch
// Task 3: the guests who keep coming back
import { db } from './prisma/db.ts'

export type Totals = { stays: number; nights: number }
export type PitchNights = { name: string; nights: number }
export type Regular = { name: string; stays: number }

// Task 1
export async function totals(): Promise<Totals> {
  throw new Error('Not implemented')
}

// Task 2
export async function nightsPerPitch(): Promise<PitchNights[]> {
  throw new Error('Not implemented')
}

// Task 3
export async function regulars(times: number): Promise<Regular[]> {
  throw new Error('Not implemented')
}

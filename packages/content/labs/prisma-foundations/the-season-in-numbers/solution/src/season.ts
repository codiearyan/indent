// Task 1: how many stays and how many nights
// Task 2: the nights of every pitch
// Task 3: the guests who keep coming back
import { db } from './prisma/db.ts'

export type Totals = { stays: number; nights: number }
export type PitchNights = { name: string; nights: number }
export type Regular = { name: string; stays: number }

// Task 1
export async function totals(): Promise<Totals> {
  const { stays, nights } = await db.orm.public.Stay.aggregate((all) => ({
    stays: all.count(),
    nights: all.sum('nights')
  }))
  return { stays, nights: nights ?? 0 }
}

// Task 2
export async function nightsPerPitch(): Promise<PitchNights[]> {
  const pitches = await db.orm.public.Pitch.select('name')
    .include('stays', (stay) => stay.sum('nights'))
    .all()
  return pitches
    .map(({ name, stays }) => ({ name, nights: stays ?? 0 }))
    .sort((a, b) => b.nights - a.nights || a.name.localeCompare(b.name))
}

// Task 3
export async function regulars(times: number): Promise<Regular[]> {
  const groups = await db.orm.public.Stay.groupBy('guestId')
    .having((group) => group.count().gte(times))
    .aggregate((group) => ({ stays: group.count() }))
  const ids = groups.map((group) => group.guestId)
  const guests = await db.orm.public.Guest.where((guest) => guest.id.in(ids)).all()
  const names = new Map(guests.map((guest) => [guest.id, guest.name]))
  return groups
    .map(({ guestId, stays }) => ({ name: names.get(guestId)!, stays }))
    .sort((a, b) => b.stays - a.stays || a.name.localeCompare(b.name))
}

// Fills the database with the diary, as it was, and writes down the nights of its stays.
import { guests, pitches, stays } from './diary.ts'
import { db } from './prisma/db.ts'

try {
  await db.execute(
    db.raw.sql`TRUNCATE "StayNight", "Stay", "Pitch", "Guest" RESTART IDENTITY CASCADE`
      .affectedCount()
      .build()
  )
  await db.orm.public.Pitch.createAll([...pitches])
  await db.orm.public.Guest.createAll(guests)
  await db.orm.public.Stay.createAll(stays)
  await db.execute(
    db.raw.sql`INSERT INTO "StayNight" ("stayId", "pitchId", "night")
      SELECT s.id, s."pitchId", to_char(s.arrives::date + n, 'YYYY-MM-DD')
      FROM "Stay" s, generate_series(0, s.nights - 1) n`
      .affectedCount()
      .build()
  )
} catch (error) {
  console.error(`The diary did not go in: ${(error as Error).message}`)
  console.error('It needs the model StayNight of Task 1, its migration, and then npm run setup.')
  process.exit(1)
}

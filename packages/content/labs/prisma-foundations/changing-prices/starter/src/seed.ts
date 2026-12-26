// Puts the pitches and the guests from the diary back, so each demo starts the same.
import { guests, pitches } from './diary.ts'
import { db } from './prisma/db.ts'

try {
  await db.execute(
    db.raw.sql`TRUNCATE "Pitch", "Guest" RESTART IDENTITY CASCADE`.affectedCount().build()
  )
  await db.orm.public.Pitch.createAll([...pitches])
  await db.orm.public.Guest.createAll(guests)
} catch (error) {
  console.error(`The diary did not go in: ${(error as Error).message}`)
  console.error(
    'Run npm run setup once, and again after every change to src/prisma/contract.prisma.'
  )
  process.exit(1)
}

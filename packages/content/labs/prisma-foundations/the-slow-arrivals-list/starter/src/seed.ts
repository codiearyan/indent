// Fills the database with the diary, as it was.
import { guests, pitches, stays } from './diary.ts'
import { db } from './prisma/db.ts'

try {
  await db.execute(
    db.raw.sql`TRUNCATE "Stay", "Pitch", "Guest" RESTART IDENTITY CASCADE`.affectedCount().build()
  )
  await db.orm.public.Pitch.createAll([...pitches])
  await db.orm.public.Guest.createAll(guests)
  await db.orm.public.Stay.createAll(stays)
} catch (error) {
  console.error(`The diary did not go in: ${(error as Error).message}`)
  console.error('Run npm run setup after every change to src/prisma/contract.prisma.')
  process.exit(1)
}

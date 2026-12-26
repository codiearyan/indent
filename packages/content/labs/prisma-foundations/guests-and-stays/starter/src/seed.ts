// Puts the diary back, so each demo starts the same.
import { guests, pitches, stays } from './diary.ts'
import { db } from './prisma/db.ts'

try {
  await db.execute(
    db.raw.sql`TRUNCATE "Pitch", "Guest" RESTART IDENTITY CASCADE`.affectedCount().build()
  )
  await db.orm.public.Pitch.createAll([...pitches])
  await db.orm.public.Guest.createAll(guests)
  await db.orm.public.Stay.createAll(stays)
} catch (error) {
  console.error(`The diary did not go in: ${(error as Error).message}`)
  console.error('Write the model Stay and its migration (Task 1), then run npm run setup and try again.')
  process.exit(1)
}

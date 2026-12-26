// Fills the database with the page from the diary, as it was. You create rows of your own in the
// next issue.
import { pitches } from './diary.ts'
import { db } from './prisma/db.ts'

try {
  await db.execute(db.raw.sql`TRUNCATE "Pitch" RESTART IDENTITY CASCADE`.affectedCount().build())
  await db.orm.public.Pitch.createAll([...pitches])
} catch (error) {
  console.error(`The diary did not go in: ${(error as Error).message}`)
  console.error('Run npm run setup after every change to src/prisma/contract.prisma.')
  process.exit(1)
}

// What is in the database now. Run it with npm run demo.
import { db } from './src/prisma/db.ts'

try {
  const pitches = await db.orm.public.Pitch.orderBy((pitch) => pitch.id.asc()).all()
  const guests = await db.orm.public.Guest.all()
  console.log('Every pitch:')
  console.table(pitches)
  console.log(`Guests: ${guests.length}`)
} catch (error) {
  console.error(`${(error as Error).message}. Your contract is ahead of the database:`)
  console.error('plan a migration and apply it, then run this again.')
  process.exitCode = 1
}

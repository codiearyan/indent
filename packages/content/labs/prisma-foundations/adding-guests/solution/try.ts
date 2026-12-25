// What the desk sees. Run it with npm run demo, after npm run setup.
import { cover } from './src/diary.ts'
import { addGuest, importGuests } from './src/guests.ts'
import { db } from './src/prisma/db.ts'

console.log('Asha rings to book, and Rosalind writes her down:')
console.log(await addGuest({ name: 'Asha Rao', email: 'asha.rao@example.com' }))

console.log(
  `\nThe inside cover has ${cover.length} lines. New guests: ${await importGuests(cover)}`
)
console.log(`The same cover once more. New guests: ${await importGuests(cover)}`)

console.log('\nEvery guest:')
console.table(await db.orm.public.Guest.orderBy((guest) => guest.id.asc()).all())

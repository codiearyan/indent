// What the campsite sees. Run it with npm run demo, after npm run setup.
import { book, move } from './src/bookings.ts'
import { db } from './src/prisma/db.ts'

async function printNights(pitch: string) {
  const nights = await db.query(
    db.raw.sql`SELECT n.night, g.name AS guest FROM "StayNight" n
      JOIN "Pitch" p ON p.id = n."pitchId"
      JOIN "Stay" s ON s.id = n."stayId"
      JOIN "Guest" g ON g.id = s."guestId"
      WHERE p.name = ${pitch} ORDER BY n.night`
      .returnsRow({ night: 'pg/text@1', guest: 'pg/text@1' })
      .build()
  )
  console.log(`The nights on ${pitch}:`)
  console.table(nights)
}

console.log('Mina and Peter book Oak for 21 August, at the same moment:')
const weekend = { pitchId: 1, arrives: '2026-08-21', nights: 2 }
console.log(await Promise.all([book({ guestId: 1, ...weekend }), book({ guestId: 2, ...weekend })]))
await printNights('Oak')

console.log("Colm's stay moves from Orchard to Stream, where Peter is, and then to Meadow:")
console.log(await move(8, 3))
console.log(await move(8, 7))
await printNights('Meadow')
await printNights('Orchard')

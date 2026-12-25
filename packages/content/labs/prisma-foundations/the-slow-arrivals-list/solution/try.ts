// What the campsite sees. Run it with npm run demo, after npm run setup.
import { arrivalsAfter, arrivalsOn } from './src/arrivals.ts'
import { db } from './src/prisma/db.ts'
import { statementsSent } from './src/statements.ts'

statementsSent()
console.log("Tomasz's list for 14 August:")
console.table(await arrivalsOn('2026-08-14'))
console.log(`Statements sent: ${statementsSent()}\n`)

const plan = await db.query(
  db.raw.sql`EXPLAIN SELECT * FROM "Stay" WHERE "arrives" = '2026-08-14'`
    .returnsRow({ 'QUERY PLAN': 'pg/text@1' })
    .build()
)
console.log('How PostgreSQL looks for that day:')
console.log(plan.map((row) => row['QUERY PLAN']).join('\n'), '\n')

console.log('The first page of the whole list:')
const first = await arrivalsAfter(null, 3)
console.table(first)

console.log('The page after it:')
const last = first.at(-1)
if (last) console.table(await arrivalsAfter({ arrives: last.arrives, id: last.id }, 3))

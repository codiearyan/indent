// Puts the diary in an empty database, once. After that the rows stay where they are, and every
// change to the model has to work around them. Plain SQL, because these rows are older than the
// fields you add in this issue, and the typed code would ask for those.
import { Client } from 'pg'
import { localDatabase } from 'prisma/local-database'
import { guests, pitches } from './diary.ts'

const client = new Client({ connectionString: await localDatabase() })
await client.connect()
try {
  const { rowCount } = await client.query('SELECT id FROM "Pitch" LIMIT 1')
  if (rowCount === 0) {
    for (const { name, kind, nightPence, power } of pitches) {
      await client.query(
        'INSERT INTO "Pitch" ("name", "kind", "nightPence", "power") VALUES ($1, $2, $3, $4)',
        [name, kind, nightPence, power]
      )
    }
    for (const { name, email, phone } of guests) {
      await client.query('INSERT INTO "Guest" ("name", "email", "phone") VALUES ($1, $2, $3)', [name, email, phone])
    }
    console.log(`The diary went in: ${pitches.length} pitches and ${guests.length} guests.\n`)
  }
} catch (error) {
  const { message } = error as Error
  if (/does not exist/.test(message)) {
    console.error('This database has no tables yet. Task 1 plans the first migration and applies it.')
  } else {
    console.error(`The diary did not go in: ${message}`)
    console.error('Run npm run setup to start the database over.')
  }
  process.exitCode = 1
} finally {
  await client.end()
}

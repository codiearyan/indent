// Puts the cards into the database. You write inserts of your own in the next issue.
import { cards } from './cards.ts'
import { db } from './db.ts'
import { tools } from './schema.ts'

await db.insert(tools).values([...cards])

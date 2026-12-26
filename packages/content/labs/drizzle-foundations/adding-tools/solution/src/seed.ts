// Puts the first five cards into the database. The box of new ones is yours to add.
import { cards } from './cards.ts'
import { db } from './db.ts'
import { tools } from './schema.ts'

await db.insert(tools).values([...cards])

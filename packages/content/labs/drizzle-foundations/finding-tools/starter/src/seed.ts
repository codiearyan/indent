// Puts the cards into the database.
import { cards } from './cards.ts'
import { db } from './db.ts'
import { tools } from './schema.ts'

await db.insert(tools).values(cards)

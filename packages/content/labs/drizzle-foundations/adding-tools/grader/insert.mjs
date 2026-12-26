// Copied into the sandbox: adds one tool through the learner's table and reads the table back.
import { db } from '../src/db.ts'
import { tools } from '../src/schema.ts'

export async function insert(tool) {
  await db.insert(tools).values(tool)
  return db.select().from(tools)
}

// npm run undo: throws your newest migration away, and library.db with it, so you can correct
// src/schema.ts and generate again. The cards themselves are in src/cards.ts.
import { existsSync, readdirSync, rmSync } from 'node:fs'

// The first 4 came with the issue, and the library has run them already.
const GIVEN = 4

const newest = (existsSync('drizzle') ? readdirSync('drizzle') : []).sort().slice(GIVEN).at(-1)

if (!newest) {
  console.log('There is no migration of your own to throw away.')
} else {
  rmSync(`drizzle/${newest}`, { recursive: true })
  rmSync('library.db', { force: true })
  console.log(`Threw away ${newest}. Correct src/schema.ts, then generate again.`)
}

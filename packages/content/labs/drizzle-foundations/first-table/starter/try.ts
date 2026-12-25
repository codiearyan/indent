// The desk's view of the database. Run it with: npm run demo
import { allTools, shelfLabel } from './src/tools.ts'

const all = await allTools()
console.log('Every tool:')
console.table(all)

console.log('Shelf labels:')
for (const tool of all) console.log(' ', shelfLabel(tool))

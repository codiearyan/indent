// Odile adds the box of new cards. Run it with: npm run demo
import { box } from './src/cards.ts'
import { addTool, addTools, allTools } from './src/tools.ts'

console.log('The first five cards:')
console.table(await allTools())

const [first, ...rest] = box
console.log('The first card of the box:')
console.log(await addTool(first))

console.log('The rest of the box:', await addTools(rest), 'added')
console.log('An empty box:', await addTools([]), 'added')

console.log('Every tool:')
console.table(await allTools())

// What people ask at the desk. Run it with: npm run demo
import { findTools, newestTools, searchTools, toolById } from './src/tools.ts'

console.log('Tool 6:', await toolById(6))
console.log('Tool 60:', await toolById(60))

for (const text of ['SAW', 'der', '%']) {
  console.log(`Names with ${text}:`, (await searchTools(text)).map((tool) => tool.name))
}

console.log('A garden tool with a deposit of at most £30:')
console.table(await findTools({ kind: 'garden', maxDepositPence: 3000 }))
console.log('Everything that works:', (await findTools({ workingOnly: true })).length, 'tools')

for (const page of [1, 2, 3]) {
  console.log(`Newest tools, page ${page}:`)
  for (const tool of await newestTools({ page, size: 3 })) {
    console.log(`  ${tool.addedOn}  ${tool.id}  ${tool.name}`)
  }
}

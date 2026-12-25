// A rehearsal of your migrations on a library that is in use. Run it with: npm run demo
import { fillInCards, hasShelves, migrations, printTools, putAway, run } from './src/rehearse.ts'

if (migrations.length === 0) {
  console.log('There is no migration in the drizzle folder yet. Task 1 makes the first one.')
}

let placed = false
for (const [i, name] of migrations.entries()) {
  try {
    run(name)
  } catch (error) {
    const { message, cause } = error as Error
    console.log(`\n${name} failed, and nothing of it was kept.`)
    console.log(message)
    if (cause instanceof Error) console.log(`The database says: ${cause.message}`)
    break
  }
  console.log(`\nAfter ${name}:`)
  if (i === 0) fillInCards()
  printTools()
  if (hasShelves() && !placed) {
    putAway('Belt sander', 'B')
    placed = true
    console.log('Marek puts the Belt sander on shelf B, next to his bench.')
  }
}

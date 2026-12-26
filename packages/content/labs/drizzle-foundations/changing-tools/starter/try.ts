// A day at the bench and at the desk. Run it with: npm run demo
import { allTools, raiseDeposits, removeBroken, removeTool, setWorking } from './src/tools.ts'

console.log('Before:')
console.table(await allTools())

console.log('Belt sander, new belt:', await setWorking(8, true))
console.log('Wood plane, broken:', await setWorking(4, false, 'Blade chipped'))
console.log('Circular saw, broken:', await setWorking(5, false, 'Guard cracked'))
console.log('Tool 60:', await setWorking(60, false))
console.table(await allTools())

console.log('Power tools, £5 more:', await raiseDeposits('power', 500), 'changed')
console.table(await allTools())

console.log('Remove tool 7:', await removeTool(7))
console.log('Remove tool 7 again:', await removeTool(7))
console.log('Gone for scrap:', await removeBroken())
console.table(await allTools())

// The desk's view of the loans. Run it with: npm run demo
import { loanCounts, toolsOut } from './src/loans.ts'

console.log('\nWho has what:')
console.table(await toolsOut())

console.log('\nHow often each tool was lent:')
console.table(await loanCounts())

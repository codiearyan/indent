// The desk's view of the loans. Run it with: npm run demo
import { loanCounts, toolsOut } from './src/loans.ts'

console.log('Who has what:')
console.table(await toolsOut())

console.log('How often each tool was lent:')
console.table(await loanCounts())

// Run it with: npm run demo
import { readFileSync } from 'node:fs'
import { overdue, phoneList, readHires, reminder } from './hires.ts'

const today = '2027-03-14'
const hires = readHires(readFileSync('hires.json', 'utf8'))

console.log(`Out: ${hires.length}`)
console.log(`Overdue on ${today}: ${overdue(hires, today).join(', ') || 'nothing'}`)
console.log(reminder(hires[0]))

try {
  console.log(`Call: ${phoneList(hires).join(', ')}`)
} catch (error) {
  console.log(`Call: ${error}`)
}

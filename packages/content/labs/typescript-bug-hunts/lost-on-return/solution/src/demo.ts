// Run it with: npm run demo
import { handOut, mendingList, newCostume, readyToHire, takeBack } from './costumes.ts'

const cloak = takeBack(handOut(newCostume('C-24', 'Red cloak')), false)
const crown = takeBack(handOut(newCostume('C-25', 'Paper crown')), true)
const boots = newCostume('C-26', 'Seven league boots')

const all = [cloak, crown, boots]
for (const { id, name, status } of all) console.log(`${id}  ${name}: ${status}`)

console.log('\nReady to hire:', readyToHire(all).join(', ') || 'nothing')
console.log('For Lionel to mend:', mendingList(all).join(', ') || 'nothing')

// Run it with: npm run demo
import { labelFor, moveTo, printLabels } from './costumes.ts'
import type { Costume } from './costumes.ts'

const costumes: Costume[] = [
  { id: 'C-12', name: 'Pirate coat', rail: 4, size: 'm' },
  { id: 'C-30', name: 'Velvet cape', rail: 2 },
  { id: 'C-41', name: 'Donkey head', rail: 7, size: 'xl' }
]

function show(what: string, run: () => unknown): void {
  try {
    console.log(`${what}:`, run())
  } catch (error) {
    console.log(`${what}: ${error}`)
  }
}

show('One label', () => labelFor(costumes, 'C-12'))
show('A cape', () => labelFor(costumes, 'C-30'))
show('The whole sheet', () => printLabels(costumes, ['C-12', 'C-14', 'C-41']))
show('Move C-41 to rail 3', () => moveTo(costumes, 'C-41', 3))
show('Move C-14 to rail 3', () => moveTo(costumes, 'C-14', 3))

// Run it with: npm run demo
import { readFileSync, writeFileSync } from 'node:fs'
import { loadTags, saveTags } from './saved.ts'
import { countCostumes, nextTag, readTags } from './tags.ts'

function show(what: string, run: () => unknown): void {
  try {
    console.log(`${what}:`, run())
  } catch (error) {
    console.log(`${what}: ${error}`)
  }
}

const text = readFileSync('scan.txt', 'utf8')
const tags = readTags(text)

console.log(`The scan:\n${text}`)
show('Read as', () => tags)
show('Costumes on the rail', () => countCostumes(tags))
show('Next free tag', () => nextTag(tags))
show('Back from tags.json', () => {
  writeFileSync('tags.json', saveTags(tags))
  return loadTags(readFileSync('tags.json', 'utf8'))
})

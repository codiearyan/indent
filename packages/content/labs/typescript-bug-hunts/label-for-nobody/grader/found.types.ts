import { findCostume } from '../src/costumes.ts'
import type { Costume } from '../src/costumes.ts'

const found = findCostume([], 'C-70')

// What comes back is a costume or nothing
export const either: Costume | undefined = found

// After asking whether it is there, it can be used like any costume
if (found) console.log(found.name.length + found.rail)

// @ts-expect-error: reading the name before anybody asked whether the costume was found
console.log(found.name)

// @ts-expect-error: handing the result on as a costume that is surely there
export const surely: Costume = found

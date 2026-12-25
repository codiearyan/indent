import { memoize } from '../src/wrap.ts'

type Telescope = { id: string; name: string }
const telescope: Telescope = { id: 'T-1', name: 'Old Brass' }

// A function from text to a number
const length: number = memoize((name: string) => name.length)('Mars')
// A function that takes a telescope
const name: string = memoize((each: Telescope) => each.name)(telescope)
// A function that may find nothing
const found: string | undefined = memoize((id: number) => ['a', 'b'].at(id))(9)

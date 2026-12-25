import { memoize } from '../src/wrap.ts'

const lengthOf = memoize((name: string) => name.length)

// @ts-expect-error: the function takes text, so a number is refused
lengthOf(4)
// @ts-expect-error: the function needs its value
lengthOf()
// @ts-expect-error: the answer is a number, so it is not text
const asText: string = lengthOf('Mars')
// @ts-expect-error: a function that may find nothing may still find nothing
const always: string = memoize((id: number) => ['a', 'b'].at(id))(9)

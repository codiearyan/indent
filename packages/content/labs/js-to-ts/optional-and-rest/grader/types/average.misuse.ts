import { average } from '../src/signs.ts'

// @ts-expect-error: a reading written as text is refused
average(2, '5')
// @ts-expect-error: the average can be missing, so it is not always a number
const sure: number = average(2, 5)
// @ts-expect-error: the answer is not text
const asText: string | undefined = average(2, 5)

import { average } from '../src/signs.ts'

// Three readings give an average, or nothing
const three: number | undefined = average(2, 5, 4)
// One reading does too
const one: number | undefined = average(2)
// A night without readings is allowed
const none: number | undefined = average()
// A list can be spread out over the call
const readings = [2, 5, 4, 1]
const list: number | undefined = average(...readings)

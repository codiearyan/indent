import { sleep } from '../src/later.ts'

// A number of milliseconds gives a promise that brings nothing
const pause: Promise<void> = sleep(20)

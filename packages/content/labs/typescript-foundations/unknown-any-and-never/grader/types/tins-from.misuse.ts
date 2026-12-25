import { tinsFrom } from '../src/cafe.ts'

// @ts-expect-error: a number of tins is a number, so it is not text
const asText: string = tinsFrom('5')
// @ts-expect-error: a call must pass the value it is asking about
tinsFrom()

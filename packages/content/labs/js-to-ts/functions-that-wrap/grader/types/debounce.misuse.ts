import { debounce } from '../src/wrap.ts'

const book = debounce((name: string, seats: number) => console.log(name, seats), 200)

// @ts-expect-error: the function takes a name and seats, so a name alone is not enough
book('Ada Fenn')
// @ts-expect-error: seats written as text are refused
book('Ada Fenn', '2')
// @ts-expect-error: the wait is a number of milliseconds, not text
debounce(() => console.log('redrawn'), '200')
// @ts-expect-error: fn has not run yet when the call is over, so there is no answer to use
const found: string = debounce((text: string) => text.trim(), 200)('moon')

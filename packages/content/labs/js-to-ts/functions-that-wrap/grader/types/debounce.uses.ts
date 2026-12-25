import { debounce } from '../src/wrap.ts'

// A function of two arguments can be debounced
const book = debounce((name: string, seats: number) => console.log(name, seats), 200)
// The arguments of the function are still its arguments
book('Ada Fenn', 2)
// A function without arguments works too
const redraw: () => void = debounce(() => console.log('redrawn'), 200)
// And so does one that gives something back, though nobody will see it
debounce((text: string) => text.length, 200)('moon')

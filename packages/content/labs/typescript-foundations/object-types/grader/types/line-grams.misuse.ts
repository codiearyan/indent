import { lineGrams } from '../src/orders.ts'

// @ts-expect-error: a line without its grams per tin
lineGrams({ tins: 4 })
// @ts-expect-error: a line without its tins
lineGrams({ gramsPerTin: 250 })
// @ts-expect-error: tins written as text
lineGrams({ tins: '4', gramsPerTin: 250 })
// @ts-expect-error: grams per tin written as text
lineGrams({ tins: 4, gramsPerTin: '250' })
// @ts-expect-error: two numbers instead of one object
lineGrams(4, 250)
// @ts-expect-error: a weight is a number, so it is not text
const asText: string = lineGrams({ tins: 4, gramsPerTin: 250 })

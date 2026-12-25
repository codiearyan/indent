// The order form. Run it with: node src/order-form.ts
// Check its types with: npm run types
//
// 1. The facts of a tin
// 2. The grams in an order
// 3. The price as text
// 4. Free shipping or not
// 5. The tins on the shelf
//
// Every task is a line or two that you write whole: export const, a name, its type, its value.
// Then remove the // in front of the console.log below it. From Task 2 on, make each value from
// the names in this part at the top, because Check puts other values in them.

// What a customer typed into the order form. It arrives as text, even the numbers.
export const formTins: string = '12'
export const formGramsPerTin: string = '50'
export const formZone: string = 'local'

// The price of the tea, in pence.
export const teaPence: number = 1250

// What Bryn typed into the stock book. On a day without a delivery, deliveredTins is ''.
export const stockTins: string = '40'
export const deliveredTins: string = '12'
export const soldTins: string = '9'

console.log('The form says:', formTins, 'tins for the', formZone, 'zone')

// Task 1: The facts of a tin
// The new tin is Evening Rooibos. It holds 80 g, costs 640 pence and has no caffeine.
// Write blend, grams, pence and caffeineFree.
export const blend: string = 'Evening Rooibos'
export const grams: number = 80
export const pence: number = 640
export const caffeineFree: boolean = true
console.log('Tin:', blend, grams, pence, caffeineFree)

// Task 2: The grams in an order
// Write orderGrams: the tins on the form times the grams in each tin.
export const orderGrams: number = Number(formTins) * Number(formGramsPerTin)
console.log('Grams:', orderGrams)

// Task 3: The price as text
// Write priceText: teaPence in pounds, with two digits after the point, like £12.50
export const priceText: string = `£${(teaPence / 100).toFixed(2)}`
console.log('Price:', priceText)

// Task 4: Free shipping or not
// Write freeShipping: true for five tins or more to the local zone, false for anything else.
export const freeShipping: boolean = formZone === 'local' && Number(formTins) >= 5
console.log('Free shipping:', freeShipping)

// Task 5: The tins on the shelf
// Write shelfTins: the tins in stock and the tins delivered, less the tins sold.
export const shelfTins: number = Number(stockTins) + Number(deliveredTins) - Number(soldTins)
console.log('On the shelf:', shelfTins)

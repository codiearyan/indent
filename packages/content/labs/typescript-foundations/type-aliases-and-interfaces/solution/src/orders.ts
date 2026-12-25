// The order code. Run it with: node src/orders.ts
// Check its types with: npm run types
//
// 1. A line of an order
// 2. A customer
// 3. Where a parcel goes
// 4. A tin from a small batch
// 5. The whole order
//
// Each task needs a type with a name, and a function that uses that name. Write the type above the
// function, with export in front of both: Check uses them from a file of its own. The property
// names are in the calls below.

// Task 1: A line of an order
// The type is called Line. lineLabel gives the tins, the blend and the grams of all the tins
// together, like: 3 x Hearth Assam, 375 g
export type Line = { blend: string; tins: number; gramsPerTin: number }

export function lineLabel(line: Line): string {
  return `${line.tins} x ${line.blend}, ${line.tins * line.gramsPerTin} g`
}

console.log('Line:', lineLabel({ blend: 'Hearth Assam', tins: 3, gramsPerTin: 125 }))

// Task 2: A customer
// Customer is an interface this time, and the phone number may be left out. Bryn rings a customer
// who gave a number and emails one who did not.
export interface Customer {
  name: string
  email: string
  phone?: string
}

export function contactLine(customer: Customer): string {
  if (customer.phone === undefined) return `Email ${customer.name} at ${customer.email}`
  return `Ring ${customer.name} on ${customer.phone}`
}

console.log(contactLine({ name: 'Wren Ashby', email: 'wren@example.com', phone: '01632 960184' }))
console.log(contactLine({ name: 'Ottoline Marsh', email: 'ottoline@example.com' }))

// Task 3: Where a parcel goes
// Two types: Address, and Parcel with an Address in it. The courier's machine only reads the town
// and the postcode in capitals, however the customer typed them.
export type Address = { name: string; street: string; town: string; postcode: string }
export type Parcel = { id: string; to: Address }

export function shipTo(parcel: Parcel): string {
  const { name, street, town, postcode } = parcel.to
  return `${parcel.id}: ${name}, ${street}, ${town.toUpperCase()} ${postcode.toUpperCase()}`
}

const millLane = { name: 'Ottoline Marsh', street: '4 Mill Lane', town: 'Bramwell', postcode: 'oh3 2tl' }
console.log('Ship:', shipTo({ id: 'OK-1042', to: millLane }))

// Task 4: A tin from a small batch
// Tin and tinLabel are right as they are. BatchTin is a Tin with a batch number too, so build it on
// Tin. A batch number always has three figures on the label, like: Ember Oolong, 100 g, batch 003
export interface Tin {
  blend: string
  grams: number
}

export function tinLabel(tin: Tin): string {
  return `${tin.blend}, ${tin.grams} g`
}

export interface BatchTin extends Tin {
  batch: number
}

export function batchLabel(tin: BatchTin): string {
  return `${tinLabel(tin)}, batch ${String(tin.batch).padStart(3, '0')}`
}

console.log('Batch:', batchLabel({ blend: 'Ember Oolong', grams: 100, batch: 3 }))

// Task 5: The whole order
// The type is called Order, and it is made of an id and the types of Tasks 1 and 2. orderSummary
// adds up the tins and the grams of every line. One tin is a tin, any other number is tins.
export type Order = { id: string; customer: Customer; lines: Line[] }

export function orderSummary(order: Order): string {
  let tins = 0
  let grams = 0
  for (const line of order.lines) {
    tins += line.tins
    grams += line.tins * line.gramsPerTin
  }
  return `${order.id} for ${order.customer.name}: ${tins} ${tins === 1 ? 'tin' : 'tins'}, ${grams} g`
}

console.log(
  'Order:',
  orderSummary({
    id: 'OK-1042',
    customer: { name: 'Wren Ashby', email: 'wren@example.com' },
    lines: [
      { blend: 'Hearth Assam', tins: 3, gramsPerTin: 125 },
      { blend: 'Morning Keemun', tins: 1, gramsPerTin: 250 }
    ]
  })
)

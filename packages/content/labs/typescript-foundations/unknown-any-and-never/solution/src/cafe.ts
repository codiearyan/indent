// The cafe's orders. Run them with: node src/cafe.ts
// Check their types with: npm run types
//
// 1. A number of tins
// 2. One order, checked
// 3. The whole list from the till
// 4. A status nobody knows
//
// The Mill Street cafe sends its orders from its own till, and nobody at Oakhollow decides what is
// in them. So the functions here take whatever comes, and find out what it is.

export type CafeOrder = { blend: string; tins: number }
export type CafeStatus = 'new' | 'paid' | 'sent'

// Task 1: A number of tins
// The till sends 3, or '3', or something that is no number of tins, such as 'a few'. Those are 0.
export function tinsFrom(value: unknown): number {
  if (typeof value === 'number') return value
  if (typeof value !== 'string') return 0
  const tins = Number(value)
  return Number.isNaN(tins) ? 0 : tins
}

console.log('Tins:', tinsFrom(3))
console.log('Tins:', tinsFrom('3'))
console.log('Tins:', tinsFrom('a few'))

// Task 2: One order, checked
// A real order is an object with a blend that is text, and at least one tin. Read the tins with
// tinsFrom. Anything else is null.
export function readOrder(data: unknown): CafeOrder | null {
  if (typeof data !== 'object' || data === null) return null
  if (!('blend' in data) || !('tins' in data)) return null
  if (typeof data.blend !== 'string') return null
  const tins = tinsFrom(data.tins)
  return tins >= 1 ? { blend: data.blend, tins } : null
}

console.log('Order:', readOrder({ blend: 'Ember Oolong', tins: '2' }))
console.log('Order:', readOrder({ blend: 'Frost Sencha', tins: 'a few' }))
console.log('Order:', readOrder('two tins please'))

// Task 3: The whole list from the till
// The till sends its orders as one text, a list in JSON. Read each one with readOrder and keep the
// real ones. Text that holds no list, or is broken, has no orders in it.
export function readOrders(text: string): CafeOrder[] {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    return []
  }
  if (!Array.isArray(data)) return []
  const orders: CafeOrder[] = []
  for (const entry of data) {
    const order = readOrder(entry)
    if (order !== null) orders.push(order)
  }
  return orders
}

console.log('Orders:', readOrders('[{ "blend": "Ember Oolong", "tins": 2 }, null, { "tins": 4 }]'))
// This text was cut off on the way. Take the // away once your function can deal with that.
console.log('Orders:', readOrders('[{ "blend": "Ember Ool'))

// Task 4: A status nobody knows
// new: Waiting for payment, paid: Ready to pack, sent: On its way. A status without a line of its
// own goes to notHandled, which gives nothing back: it throws an error that names the status.
export function notHandled(status: never): never {
  throw new Error(`Nobody handles the status ${status}`)
}

export function statusLine(status: CafeStatus): string {
  switch (status) {
    case 'new':
      return 'Waiting for payment'
    case 'paid':
      return 'Ready to pack'
    case 'sent':
      return 'On its way'
    default:
      return notHandled(status)
  }
}

console.log('Status:', statusLine('paid'))

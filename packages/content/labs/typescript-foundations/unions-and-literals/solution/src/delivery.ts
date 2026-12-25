// The delivery code. Run it with: node src/delivery.ts
// Check its types with: npm run types
//
// 1. Old and new order refs
// 2. The fee for a zone
// 3. What happens to an order next
// 4. Where a parcel goes
//
// Rafe typed everything here as plain text, so any word at all was a zone. In each task, write
// types that allow what the shop really uses and nothing else. Write a type above the function
// that uses it, with export in front of both.

// Task 1: Old and new order refs
// Orders from before the website have a number for a ref, like 977. New ones have text, like
// 'OK-1042'. Most days Bryn packs some of each, and some days there is nothing to pack.
export function refLine(refs: (string | number)[]): string {
  if (refs.length === 0) return 'Nothing to pack'
  return `To pack: ${refs.join(', ')}`
}

console.log(refLine([977, 'OK-1042', 'OK-1043']))
console.log(refLine([]))

// Task 2: The fee for a zone
// The type is called Zone. The fees are 295 for 'local', 450 for 'national' and 1200 for 'europe'.
// More than 2000 g costs 300 on top, except locally: Bryn takes those by bike.
export type Zone = 'local' | 'national' | 'europe'

export function zoneFee(zone: Zone, grams: number): number {
  if (zone === 'local') return 295
  const extra = grams > 2000 ? 300 : 0
  if (zone === 'national') return 450 + extra
  return 1200 + extra
}

console.log('Fee:', zoneFee('local', 375))
console.log('Fee:', zoneFee('national', 2600))

// Task 3: What happens to an order next
// The type is called Status. A 'paid' order is 'packed' next, then 'sent', and there it stays. An
// order 'on hold' goes back to 'paid'.
export type Status = 'on hold' | 'paid' | 'packed' | 'sent'

export function nextStatus(status: Status): Status {
  if (status === 'on hold') return 'paid'
  if (status === 'paid') return 'packed'
  return 'sent'
}

console.log('Next:', nextStatus('paid'))
console.log('Next:', nextStatus('on hold'))

// Task 4: Where a parcel goes
// The type is called Delivery, and it is one of three object shapes, told apart by their kind:
// 'post' has an address, 'locker' has a locker, and 'collect' has nothing else.
// The order form has a box for each, and a box nobody filled in is ''. The locker goes first.
export type Delivery =
  | { kind: 'post'; address: string }
  | { kind: 'locker'; locker: string }
  | { kind: 'collect' }

export function deliveryFor(address: string, locker: string): Delivery {
  if (locker !== '') return { kind: 'locker', locker }
  if (address !== '') return { kind: 'post', address }
  return { kind: 'collect' }
}

console.log(deliveryFor('', 'L-17'))
console.log(deliveryFor('4 Mill Lane, Bramwell', ''))
console.log(deliveryFor('', ''))

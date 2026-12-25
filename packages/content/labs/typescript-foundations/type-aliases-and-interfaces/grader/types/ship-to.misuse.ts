import { shipTo, type Address, type Parcel } from '../src/orders.ts'

// @ts-expect-error: an address without its postcode is refused
const noPostcode: Address = { name: 'Fen Okafor', street: '12 Weir Road', town: 'Lowmarsh' }
// @ts-expect-error: an address without its street is refused
const noStreet: Address = { name: 'Fen Okafor', town: 'Lowmarsh', postcode: 'OH9 1AB' }
// @ts-expect-error: an address without a name is refused
const noName: Address = { street: '12 Weir Road', town: 'Lowmarsh', postcode: 'OH9 1AB' }
// @ts-expect-error: a parcel without its id is refused
const noId: Parcel = { to: { name: 'Fen Okafor', street: '12 Weir Road', town: 'Lowmarsh', postcode: 'OH9 1AB' } }
// @ts-expect-error: a parcel goes to an Address, not to one line of text
const flat: Parcel = { id: 'OK-5120', to: '12 Weir Road, Lowmarsh' }
// @ts-expect-error: shipTo refuses a parcel that goes nowhere
shipTo({ id: 'OK-5120' })

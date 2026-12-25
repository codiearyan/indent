import { shipTo, type Address, type Parcel } from '../src/orders.ts'

// An address on its own
const to: Address = { name: 'Fen Okafor', street: '12 Weir Road', town: 'Lowmarsh', postcode: 'OH9 1AB' }
// A parcel that goes to that address
const parcel: Parcel = { id: 'OK-5120', to }
const town: string = parcel.to.town
const line: string = shipTo(parcel)

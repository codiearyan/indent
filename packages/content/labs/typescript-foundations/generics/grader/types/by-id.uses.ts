import { byId } from '../src/lists.ts'

const orders = [
  { id: 'OK-3001', tins: 2 },
  { id: 'OK-3002', tins: 6 }
]
const customers = [{ id: 'C-12', name: 'Ottoline Marsh', phone: '01632 960112' }]

// An order that was found still has its tins
const tins: number | undefined = byId(orders, 'OK-3002')?.tins
// A customer who was found still has a phone number
const phone: string | undefined = byId(customers, 'C-12')?.phone

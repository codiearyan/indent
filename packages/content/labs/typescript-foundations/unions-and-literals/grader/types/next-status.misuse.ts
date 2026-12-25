import { nextStatus, type Status } from '../src/delivery.ts'

// @ts-expect-error: 'shipped' is not a status the shop uses
nextStatus('shipped')
// @ts-expect-error: 'Sent' with a capital is not a Status
const capital: Status = 'Sent'
const typed: string = 'paid'
// @ts-expect-error: a value that may be any text is too wide to be a Status
nextStatus(typed)

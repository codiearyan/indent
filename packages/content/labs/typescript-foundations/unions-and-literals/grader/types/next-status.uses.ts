import { nextStatus, type Status } from '../src/delivery.ts'

// Each of the four words is a Status
const all: Status[] = ['on hold', 'paid', 'packed', 'sent']
// What comes back is one of the four words, not any text
const next: 'on hold' | 'paid' | 'packed' | 'sent' = nextStatus(all[0])
// So it can go straight in again
const twice: Status = nextStatus(nextStatus('paid'))

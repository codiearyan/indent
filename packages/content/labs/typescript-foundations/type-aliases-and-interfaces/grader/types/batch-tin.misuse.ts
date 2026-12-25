import { batchLabel, type BatchTin, type Tin } from '../src/orders.ts'

const plain: Tin = { blend: 'Hearth Assam', grams: 250 }
// @ts-expect-error: a batch tin still needs the grams every tin has
const noGrams: BatchTin = { blend: 'Frost Sencha', batch: 7 }
// @ts-expect-error: a batch number is a number, so text is refused
const wordy: BatchTin = { blend: 'Frost Sencha', grams: 50, batch: '007' }
// @ts-expect-error: a plain tin has no batch, so batchLabel refuses it
batchLabel(plain)

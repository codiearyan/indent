// Check's own order.ts with a property more, to see which files follow it.
export type Order = {
  id: string
  blend: string
  tins: number
  grams: number
  express: boolean
  giftNote: string
}

export function newOrder(id: string, blend: string, tins: number, gramsPerTin: number): Order {
  return { id, blend, tins, grams: tins * gramsPerTin, express: false, giftNote: '' }
}

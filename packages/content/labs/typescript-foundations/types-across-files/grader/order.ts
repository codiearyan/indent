// Check's own order.ts, so the files that import it never wait on Task 1.
export type Order = {
  id: string
  blend: string
  tins: number
  grams: number
  express: boolean
}

export function newOrder(id: string, blend: string, tins: number, gramsPerTin: number): Order {
  return { id, blend, tins, grams: tins * gramsPerTin, express: false }
}

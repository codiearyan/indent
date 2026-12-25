// Check's own order.ts, so the files that import it never wait on Task 1.
export type Order = {
  id: string
  blend: string
  tins: number
  grams: number
  express: boolean
}

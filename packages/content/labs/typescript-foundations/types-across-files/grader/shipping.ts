// Check's own shipping.ts, with the prices of another courier: a bill that keeps its own copy of the
// rules does not follow them.
import type { Order } from './order.ts'

export function shippingFor(order: Order): number {
  return order.express ? order.grams + 7 : order.grams
}

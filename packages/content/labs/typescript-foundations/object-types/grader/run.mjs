/** The order that went in, as it looks after addTins has run. */
export const original = (addTins) => {
  const order = { id: 'OK-1077', tins: 5 }
  addTins(order, 4)
  return order
}

/** Whether the order that comes back is another object than the one that went in. */
export const isNew = (addTins) => {
  const order = { id: 'OK-1077', tins: 5 }
  return addTins(order, 0) !== order
}

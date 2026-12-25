/** The order that went in, as it looks after addTins has run. */
export const original = (addTins) => {
  const order = { id: 'OK-1077', tins: 5 }
  addTins(order, 4)
  return order
}

/** Whether changing the order that came back leaves the one that went in alone. */
export const isNew = (addTins) => {
  const order = { id: 'OK-1077', tins: 5 }
  return addTins(order, 0) !== order
}

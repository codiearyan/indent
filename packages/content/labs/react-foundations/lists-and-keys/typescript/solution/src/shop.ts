export type ShopItem = {
  id: string
  name: string
  pricePence: number
  stock: number
}

// Anjali's stock list for the gift shop. She adds new items at the end.
export const items: ShopItem[] = [
  { id: 'pin-14', name: 'Enamel pin, tram 14', pricePence: 350, stock: 24 },
  { id: 'map-1950', name: 'Network map, 1950', pricePence: 600, stock: 0 },
  { id: 'mug-belle', name: 'Foundry Belle mug', pricePence: 900, stock: 6 },
  { id: 'cards-6', name: 'Postcards, set of six', pricePence: 400, stock: 40 },
  { id: 'book-lines', name: 'The lines of Coalbrook', pricePence: 1499, stock: 3 },
  { id: 'whistle', name: "Conductor's whistle", pricePence: 500, stock: 12 }
]

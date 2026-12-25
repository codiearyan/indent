export type ShopItem = {
  id: string
  name: string
  pricePence: number
}

// One line of the basket: the item, and how many of it.
export type Line = {
  id: string
  name: string
  pricePence: number
  qty: number
}

// What is on the shelf by the till today.
export const items: ShopItem[] = [
  { id: 'pin-14', name: 'Enamel pin, tram 14', pricePence: 350 },
  { id: 'mug-belle', name: 'Foundry Belle mug', pricePence: 900 },
  { id: 'cards-6', name: 'Postcards, set of six', pricePence: 400 },
  { id: 'whistle', name: "Conductor's whistle", pricePence: 500 }
]

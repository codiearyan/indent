import { useState } from 'react'
import { discounted, formatPence } from './money.ts'
import type { Product, ShopShelf } from './shop.ts'

// Tasks, in order:
// 1. Make DiscountContext in discount.ts, with no discount by default.
// 2. Read the discount in Price from the context, not from a prop.
// 3. Provide the discount from ShopPage, and stop handing it down through Shelf and ShopItem.
// 4. Keep the shelves marked fullPrice at full price, even for members.

type ShopPageProps = {
  shelves: ShopShelf[]
  memberDiscount: number
}

export function ShopPage({ shelves, memberDiscount }: ShopPageProps) {
  const [member, setMember] = useState(false)
  const discount = member ? memberDiscount : 0

  return (
    <div className="shop">
      <label className="member">
        <input type="checkbox" checked={member} onChange={(event) => setMember(event.target.checked)} />
        Member of the museum
      </label>
      {shelves.map((shelf) => (
        <Shelf key={shelf.id} shelf={shelf} discount={discount} />
      ))}
    </div>
  )
}

type ShelfProps = {
  shelf: ShopShelf
  discount: number
}

export function Shelf({ shelf, discount }: ShelfProps) {
  return (
    <section className="shelf">
      <h2>{shelf.name}</h2>
      <ul className="shop-list">
        {shelf.items.map((item) => (
          <ShopItem key={item.id} item={item} discount={discount} />
        ))}
      </ul>
    </section>
  )
}

type ShopItemProps = {
  item: Product
  discount: number
}

export function ShopItem({ item, discount }: ShopItemProps) {
  return (
    <li>
      <span className="name">{item.name}</span>
      <Price pence={item.pricePence} discount={discount} />
    </li>
  )
}

type PriceProps = {
  pence: number
  discount: number
}

export function Price({ pence, discount }: PriceProps) {
  return <span className="price">{formatPence(discounted(pence, discount))}</span>
}

import { ShopPage } from './Shop.tsx'
import { MEMBER_DISCOUNT, shelves } from './shop.ts'

export function App() {
  return (
    <div className="screen">
      <h1>Coalbrook Tram Museum</h1>
      <ShopPage shelves={shelves} memberDiscount={MEMBER_DISCOUNT} />
    </div>
  )
}

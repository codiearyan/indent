import { items } from './shop.ts'
import { Till } from './Till.tsx'

export function App() {
  return (
    <div className="screen">
      <h1>Coalbrook Tram Museum</h1>
      <Till items={items} />
    </div>
  )
}

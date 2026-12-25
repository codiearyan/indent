import { earlier, MAX_COMMENT } from './book.ts'
import { Guestbook } from './Guestbook.tsx'

export function App() {
  return (
    <div className="screen">
      <h1>Coalbrook Tram Museum</h1>
      <Guestbook earlier={earlier} maxComment={MAX_COMMENT} />
    </div>
  )
}

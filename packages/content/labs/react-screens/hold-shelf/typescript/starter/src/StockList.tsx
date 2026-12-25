import { RecordCard } from './RecordCard.tsx'
import type { VinylRecord } from './stock.ts'

export function StockList({ records }: { records: VinylRecord[] }) {
  return (
    <ul className="stock-list">
      {records.map((record) => (
        <li key={record.id}>
          <RecordCard record={record} />
        </li>
      ))}
    </ul>
  )
}

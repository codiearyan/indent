import { RecordCard } from './RecordCard.tsx'
import type { VinylRecord } from './stock.ts'

type StockListProps = {
  records: VinylRecord[]
  heldIds: string[]
  onToggleHold: (id: string) => void
}

export function StockList({ records, heldIds, onToggleHold }: StockListProps) {
  return (
    <ul className="stock-list">
      {records.map((record) => (
        <li key={record.id}>
          <RecordCard
            record={record}
            held={heldIds.includes(record.id)}
            onToggleHold={() => onToggleHold(record.id)}
          />
        </li>
      ))}
    </ul>
  )
}

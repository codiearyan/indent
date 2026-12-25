import { RecordCard } from './RecordCard.tsx'
import type { VinylRecord } from './useStock.ts'

type StockListProps = {
  records: VinylRecord[]
  heldIds: string[]
  onToggleHold: (id: string) => void
  onOpen: (id: string) => void
}

export function StockList({ records, heldIds, onToggleHold, onOpen }: StockListProps) {
  return (
    <ul className="stock-list">
      {records.map((record) => (
        <li key={record.id}>
          <RecordCard
            record={record}
            held={heldIds.includes(record.id)}
            onToggleHold={() => onToggleHold(record.id)}
            onOpen={() => onOpen(record.id)}
          />
        </li>
      ))}
    </ul>
  )
}

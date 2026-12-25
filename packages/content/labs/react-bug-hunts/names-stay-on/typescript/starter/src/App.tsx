import { LaneBoard } from './LaneBoard.tsx'
import { bookedLanes } from './lanes.ts'

export function App() {
  return (
    <div className="desk">
      <h1>Brimwell Lido</h1>
      <LaneBoard booked={bookedLanes} />
    </div>
  )
}

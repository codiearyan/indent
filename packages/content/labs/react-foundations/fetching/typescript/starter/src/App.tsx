import { useState } from 'react'
import { days } from './days.ts'
import { Timetable } from './Timetable.tsx'

export function App() {
  const [day, setDay] = useState(days[0].id)

  return (
    <div className="screen">
      <h1>Coalbrook Tram Museum</h1>
      <label className="picker">
        Rides on
        <select value={day} onChange={(event) => setDay(event.target.value)}>
          {days.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
      </label>
      <Timetable day={day} />
    </div>
  )
}

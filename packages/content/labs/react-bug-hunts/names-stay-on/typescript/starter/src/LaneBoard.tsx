import { useState } from 'react'
import type { Lane } from './lanes.ts'

// Ticket BL-36, from Agnieszka: a swimmer taken off stays on the board.
// Tasks, in order:
// 1. Take a swimmer off the board at once.
// 2. Keep the swimmers added today out of the morning's bookings.
// 3. Leave the rest of the board as it was.

export function LaneBoard({ booked }: { booked: Lane[] }) {
  const [lanes, setLanes] = useState(booked)
  const [name, setName] = useState('')
  const [laneNumber, setLaneNumber] = useState(booked[0].number)

  function addSwimmer(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name.trim()) return
    const lane = lanes.find((l) => l.number === laneNumber)
    if (!lane) return
    lane.swimmers.push(name.trim())
    setLanes(lanes)
    setName('')
  }

  function takeOff(number: number, index: number) {
    const lane = lanes.find((l) => l.number === number)
    if (!lane) return
    lane.swimmers.splice(index, 1)
    setLanes(lanes)
  }

  function toggleLane(number: number) {
    setLanes(lanes.map((l) => (l.number === number ? { ...l, closed: !l.closed } : l)))
  }

  function newSession() {
    setLanes(booked)
  }

  return (
    <section className="lane-board">
      <h2>Lane board</h2>
      <form className="add" onSubmit={addSwimmer}>
        <input
          className="name"
          aria-label="Swimmer's name"
          placeholder="Swimmer's name"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <select
          className="lane-pick"
          aria-label="Lane"
          value={laneNumber}
          onChange={(event) => setLaneNumber(Number(event.target.value))}
        >
          {lanes.map((lane) => (
            <option key={lane.number} value={lane.number}>
              Lane {lane.number}
            </option>
          ))}
        </select>
        <button className="add-swimmer" type="submit">
          Add
        </button>
      </form>
      <div className="lanes">
        {lanes.map((lane) => (
          <div key={lane.number} className={lane.closed ? 'lane closed' : 'lane'}>
            <h3>Lane {lane.number}</h3>
            <p className="speed">
              {lane.speed}
              {lane.closed ? ', closed' : ''}
            </p>
            <ul className="swimmers">
              {lane.swimmers.map((swimmer, index) => (
                <li key={index}>
                  <span className="swimmer">{swimmer}</span>
                  <button className="take-off" onClick={() => takeOff(lane.number, index)}>
                    Take off
                  </button>
                </li>
              ))}
            </ul>
            <button className="toggle" onClick={() => toggleLane(lane.number)}>
              {lane.closed ? 'Open lane' : 'Close lane'}
            </button>
          </div>
        ))}
      </div>
      <button className="new-session" onClick={newSession}>
        New session
      </button>
    </section>
  )
}

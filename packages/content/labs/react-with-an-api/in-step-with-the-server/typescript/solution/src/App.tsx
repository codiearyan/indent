import { useEffect, useState } from 'react'
import { getWorkshops, type BookingAnswer } from './api.ts'
import { BookingForm } from './BookingForm.tsx'
import { WorkshopCard } from './WorkshopCard.tsx'
import type { Workshop } from '../server/workshops.ts'

type LoadStatus = 'loading' | 'ready' | 'failed'

export function App() {
  const [workshops, setWorkshops] = useState<Workshop[] | null>(null)
  const [status, setStatus] = useState<LoadStatus>('loading')
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    getWorkshops()
      .then((list) => {
        setWorkshops(list)
        setStatus('ready')
      })
      .catch((failure: Error) => {
        setError(failure.message)
        setStatus('failed')
      })
  }, [attempt])

  // Asks for the list again and leaves the status alone, so the cards stay while it travels.
  function refresh() {
    setAttempt((count) => count + 1)
  }

  function tryAgain() {
    setStatus('loading')
    refresh()
  }

  // The answer to a booking carries the workshop as the server now has it.
  function handleBooked({ workshop }: BookingAnswer) {
    setWorkshops((list) => list && list.map((item) => (item.id === workshop.id ? workshop : item)))
  }

  return (
    <div className="screen">
      <header className="topbar">
        <h1 className="brand">Kilnworth Pottery</h1>
        <p className="brand-sub">Book a place at a workshop this week</p>
      </header>
      <main className="layout">
        <section aria-label="Workshops">
          <h2 className="section-title">This week</h2>
          {status === 'loading' && (
            <p className="status-line" role="status">
              Loading this week's workshops...
            </p>
          )}
          {status === 'failed' && (
            <div className="error-line" role="alert">
              <span>{error}</span>
              <button type="button" onClick={tryAgain}>
                Try again
              </button>
            </div>
          )}
          {status === 'ready' && workshops !== null && workshops.length === 0 && (
            <p className="empty-line">No workshops this week.</p>
          )}
          {status === 'ready' && workshops !== null && workshops.length > 0 && (
            <ul className="workshops">
              {workshops.map((workshop) => (
                <WorkshopCard key={workshop.id} workshop={workshop} />
              ))}
            </ul>
          )}
        </section>
        <BookingForm workshops={workshops ?? []} onBooked={handleBooked} onRefused={refresh} />
      </main>
    </div>
  )
}

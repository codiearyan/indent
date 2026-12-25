import { useEffect, useState } from 'react'
import { follow } from './tracker.ts'

// Where a tram is now, from its tracker: null until its first report, or while there is no tram.
export function useTramStop(number: number | null): string | null {
  const [at, setAt] = useState<string | null>(null)

  useEffect(() => {
    setAt(null)
    if (number === null) return
    return follow(number, setAt)
  }, [number])

  return at
}

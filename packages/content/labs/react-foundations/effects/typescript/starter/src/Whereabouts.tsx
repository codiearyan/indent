import { useEffect, useState } from 'react'

// Tasks, in order:
// 1. Follow the tram with an effect when Whereabouts appears, and show where it is.
// 2. Stop following when Whereabouts goes.
// 3. Follow the tram that is chosen now, and never show where the last one was.
// 4. Work out the stops still to come while drawing, without an effect.

type WhereaboutsProps = {
  number: number
  stops: string[]
}

export function Whereabouts({ number, stops }: WhereaboutsProps) {
  const [at, setAt] = useState<string | null>(null)

  return (
    <section className="whereabouts">
      <h2>Tram {number}</h2>
      <p className="at">{at ? `At ${at}` : 'Waiting for the tracker'}</p>
      <LineMap stops={stops} at={at} />
    </section>
  )
}

type LineMapProps = {
  stops: string[]
  at: string | null
}

export function LineMap({ stops, at }: LineMapProps) {
  const [ahead, setAhead] = useState<string[]>([])

  useEffect(() => {
    setAhead(at === null ? stops : stops.slice(stops.indexOf(at) + 1))
  }, [])

  return (
    <div className="line-map">
      <h3>Still to come</h3>
      <ol className="ahead">
        {ahead.map((stop) => (
          <li key={stop}>{stop}</li>
        ))}
      </ol>
    </div>
  )
}

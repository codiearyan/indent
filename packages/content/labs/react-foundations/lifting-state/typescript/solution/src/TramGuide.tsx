import { useState } from 'react'
import type { Tram } from './trams.ts'

// Tasks, in order:
// 1. Keep the chosen tram in TramGuide, and hand it down to TramList and TramPanel.
// 2. Choose a tram from the list: TramList calls onChoose.
// 3. Next tram from the panel: TramPanel calls onNext, and TramGuide moves on.

type TramListProps = {
  trams: Tram[]
  chosen: number
  onChoose: (number: number) => void
}

export function TramList({ trams, chosen, onChoose }: TramListProps) {
  return (
    <ul className="tram-list">
      {trams.map((tram) => (
        <li key={tram.number}>
          <button aria-pressed={tram.number === chosen} onClick={() => onChoose(tram.number)}>
            <span className="number">{tram.number}</span> {tram.name}
          </button>
        </li>
      ))}
    </ul>
  )
}

type TramPanelProps = {
  tram: Tram
  onNext: () => void
}

export function TramPanel({ tram, onNext }: TramPanelProps) {
  return (
    <section className="tram-panel">
      <h2>{tram.name}</h2>
      <p className="built">
        Tram {tram.number}, built in {tram.built}
      </p>
      <p className="story">{tram.story}</p>
      <button className="next" onClick={onNext}>
        Next tram
      </button>
    </section>
  )
}

export function TramGuide({ trams }: { trams: Tram[] }) {
  const [chosen, setChosen] = useState(trams[0].number)
  const tram = trams.find((t) => t.number === chosen)!

  function next() {
    const at = trams.indexOf(tram)
    setChosen(trams[(at + 1) % trams.length].number)
  }

  return (
    <div className="guide">
      <TramList trams={trams} chosen={chosen} onChoose={setChosen} />
      <TramPanel tram={tram} onNext={next} />
    </div>
  )
}

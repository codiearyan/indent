import { TramGuide } from './TramGuide.tsx'
import { trams } from './trams.ts'

export function App() {
  return (
    <div className="screen">
      <h1>Coalbrook Tram Museum</h1>
      <TramGuide trams={trams} />
    </div>
  )
}

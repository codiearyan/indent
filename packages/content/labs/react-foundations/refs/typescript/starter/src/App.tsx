import { Cab } from './Cab.tsx'
import { stops } from './line.ts'

export function App() {
  return (
    <div className="screen">
      <h1>Coalbrook Tram Museum</h1>
      <Cab stops={stops} />
    </div>
  )
}

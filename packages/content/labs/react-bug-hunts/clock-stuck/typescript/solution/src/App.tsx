import { Gate } from './Gate.tsx'
import { lido } from './lido.ts'

export function App() {
  return (
    <div className="desk">
      <h1>Brimwell Lido</h1>
      <Gate capacity={lido.capacity} sessionMinutes={lido.sessionMinutes} />
    </div>
  )
}

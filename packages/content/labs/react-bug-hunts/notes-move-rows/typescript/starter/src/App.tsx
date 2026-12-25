import { saturdayLesson } from './lesson.ts'
import { Register } from './Register.tsx'

export function App() {
  return (
    <div className="desk">
      <h1>Brimwell Lido</h1>
      <Register lesson={saturdayLesson} />
    </div>
  )
}

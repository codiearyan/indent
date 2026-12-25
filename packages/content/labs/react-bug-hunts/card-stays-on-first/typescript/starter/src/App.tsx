import { MemberDesk } from './MemberDesk.tsx'
import { memberList } from './members.ts'

export function App() {
  return (
    <div className="desk">
      <h1>Brimwell Lido</h1>
      <MemberDesk members={memberList} />
    </div>
  )
}

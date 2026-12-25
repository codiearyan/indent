// Larkrise has grown: 25 of every tool, 40 members and 2,000 loans.
import { cards } from './cards.ts'
import { db } from './db.ts'
import { loans, members, tools } from './schema.ts'

const COPIES = 25
const LOANS_PER_TOOL = 10
const first = ['Ines', 'Tom', 'Wren', 'Yusuf', 'Ada', 'Bram', 'Cleo', 'Dina']
const last = ['Farrow', 'Achebe', 'Castell', 'Dell', 'Moss']

const day = (n: number) => new Date(Date.UTC(2026, 0, 12 + n)).toISOString().slice(0, 10)

const allTools = cards.flatMap((card) =>
  Array.from({ length: COPIES }, (_, i) => ({
    ...card,
    name: `${card.name} ${String(i + 1).padStart(2, '0')}`,
    addedOn: day(0)
  }))
)
const allMembers = Array.from({ length: first.length * last.length }, (_, i) => {
  const name = `${first[i % first.length]} ${last[i % last.length]}`
  return {
    name,
    email: `${name.toLowerCase().replace(' ', '.')}@larkrise.example`,
    joinedOn: day(0)
  }
})
const allLoans = Array.from({ length: allTools.length * LOANS_PER_TOOL }, (_, i) => {
  const tool = i % allTools.length
  const turn = Math.floor(i / allTools.length)
  const lent = turn * 14 + (tool % 11)
  const stillOut = turn === LOANS_PER_TOOL - 1 && tool % 3 === 0
  return {
    toolId: tool + 1,
    memberId: ((tool * 7 + turn) % allMembers.length) + 1,
    lentOn: day(lent),
    dueOn: day(lent + 7),
    returnedOn: stillOut ? null : day(lent + 6)
  }
})

await db.insert(tools).values(allTools)
await db.insert(members).values(allMembers)
await db.insert(loans).values(allLoans)

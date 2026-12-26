// Task 2: one member, with every loan and its tool
// Task 3: the members who have something out
import { db } from './db.ts'

// Task 2
export async function memberCard(id: number) {
  return db.query.members.findFirst({
    where: { id },
    with: {
      loans: {
        orderBy: { lentOn: 'desc' },
        with: { tool: true }
      }
    }
  })
}

// Task 3
export async function openCards() {
  return db.query.members.findMany({
    columns: { name: true },
    where: { loans: { returnedOn: { isNull: true } } },
    orderBy: { name: 'asc' },
    with: {
      loans: {
        columns: { dueOn: true },
        where: { returnedOn: { isNull: true } },
        orderBy: { dueOn: 'asc' },
        with: { tool: { columns: { name: true } } }
      }
    }
  })
}

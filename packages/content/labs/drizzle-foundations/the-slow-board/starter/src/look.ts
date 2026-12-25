// Two ways to look at what your code asks the database. The demo uses both.
import { db } from './db.ts'

/** Runs `ask`, and counts the statements it sends and the rows it gets back for them. */
export async function count<T>(ask: () => Promise<T>) {
  const client = db.$client
  const prepare = client.prepare.bind(client)
  let statements = 0
  let rows = 0
  client.prepare = (...args) => {
    statements += 1
    const statement = prepare(...args)
    const all = statement.all.bind(statement)
    statement.all = (...params: any[]) => {
      const found = all(...params)
      rows += found.length
      return found
    }
    return statement
  }
  try {
    return { answer: await ask(), cost: `statements: ${statements}, rows fetched: ${rows}` }
  } finally {
    client.prepare = prepare
  }
}

/** The steps the database plans for a query, without running it. */
export function plan(query: { toSQL(): { sql: string; params: unknown[] } }): string[] {
  const { sql, params } = query.toSQL()
  const steps = db.$client.prepare(`EXPLAIN QUERY PLAN ${sql}`).all(...(params as string[]))
  return steps.map((step) => String(step.detail))
}

import { and, eq, isNull } from 'drizzle-orm'
import { db } from './db.ts'
import { loans } from './schema.ts'

/** Who has this tool? The desk asks it whenever somebody picks a tool from the shelf. */
export function openLoanOf(toolId: number) {
  return db
    .select()
    .from(loans)
    .where(and(eq(loans.toolId, toolId), isNull(loans.returnedOn)))
}

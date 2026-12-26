import { tools } from './schema.ts'

type Row = typeof tools.$inferSelect
type Same<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false

export const kinds: Same<Row['kind'], 'hand' | 'power' | 'garden'> = true

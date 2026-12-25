import type { Tool } from './schema.ts'

type Same<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false

export const columns: Same<
  Pick<Tool, 'working' | 'note' | 'addedOn'>,
  { working: boolean; note: string | null; addedOn: string }
> = true

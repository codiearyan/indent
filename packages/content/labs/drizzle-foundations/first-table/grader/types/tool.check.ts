import type { Tool } from './schema.ts'

type Same<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false

export const tool: Same<
  Tool,
  { id: number; name: string; kind: 'hand' | 'power' | 'garden'; depositPence: number }
> = true

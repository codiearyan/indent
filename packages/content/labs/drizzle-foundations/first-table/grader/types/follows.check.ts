import type { Tool } from './schema.ts'

export const follows: 'graderColumn' extends keyof Tool ? true : false = true

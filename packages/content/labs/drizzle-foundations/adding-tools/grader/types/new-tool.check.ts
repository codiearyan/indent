import type { NewTool } from './schema.ts'

export const short: NewTool = { name: 'Pipe wrench', kind: 'hand', depositPence: 1250 }
export const full: NewTool = { ...short, working: false, note: null, addedOn: '2026-02-03' }

// @ts-expect-error a new tool needs a deposit
export const half: NewTool = { name: 'Pipe wrench', kind: 'hand' }

// @ts-expect-error a boat is not a kind of tool
export const odd: NewTool = { name: 'Pipe wrench', kind: 'boat', depositPence: 1250 }

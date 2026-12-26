import { CLEANING_DAYS, depositFor } from '../src/deposits.ts'
import type { Kind } from '../src/kinds.ts'

// A deposit is a number of pence
export const hat: number = depositFor('hat')

// The days of a dress are a number
export const days: number = CLEANING_DAYS.dress

declare const kind: Kind

// The days of any kind in kinds.ts are a number, masks included
export const each: number = CLEANING_DAYS[kind]

declare const anyWord: string

// @ts-expect-error: days looked up by any word at all
CLEANING_DAYS[anyWord]

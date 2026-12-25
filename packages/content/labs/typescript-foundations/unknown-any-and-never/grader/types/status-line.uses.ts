import { notHandled, statusLine, type CafeStatus } from '../src/cafe.ts'

// Any status the cafe has gives a line of text
declare const status: CafeStatus
const line: string = statusLine(status)
// notHandled takes what is left once every status has its line, and never gives back
declare const nothing: never
const left: never = notHandled(nothing)

// Task 3: a new guest and their first stay, written down together
import { db } from './prisma/db.ts'

export type FirstStay = {
  name: string
  email: string
  arrives: string
  nights: number
  pitchId: number
}

// Task 3
export async function welcome(booking: FirstStay) {
  throw new Error('Not implemented')
}

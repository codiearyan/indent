// The code that talks to the studio's API. It moved here from App.tsx so the booking form can use
// it too.
import type { Workshop } from '../server/workshops.ts'

const UNREACHABLE = 'The studio could not be reached. Check the connection and try again.'

export type BookingAnswer = {
  booking: { id: number; workshopId: number; name: string }
  workshop: Workshop
}

// What an error answer may hold. Any of it can be missing.
type ErrorBody = { error?: { message?: string } }

// Sends a request to the API and resolves with the JSON of the answer. When no answer comes, or
// the answer has an error status, it rejects with an Error whose message a visitor can read: the
// server's own message when it sent one. `options` are the same as fetch's.
export async function request<T>(path: string, options?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(path, options)
  } catch (error) {
    // A cancelled request is not a failure: pass it on as it is, so the caller can tell.
    if (error instanceof Error && error.name === 'AbortError') throw error
    throw new Error(UNREACHABLE)
  }
  if (!response.ok) {
    // Not every error answer is the API's JSON: something in between may answer with a web page.
    const body: ErrorBody | null = await response.json().catch(() => null)
    throw new Error(
      body?.error?.message ??
        `The studio's server had a problem (status ${response.status}). Try again in a minute.`
    )
  }
  return response.json()
}

export function getWorkshops(day: string, signal: AbortSignal) {
  const path = day === 'all' ? '/api/workshops' : `/api/workshops?day=${day}`
  return request<Workshop[]>(path, { signal })
}

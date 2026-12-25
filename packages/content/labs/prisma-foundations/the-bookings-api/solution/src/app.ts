// Task 1: GET /pitches and GET /pitches/:id
// Task 2: POST /bookings
// Task 3: DELETE /bookings/:id, and what people hear when something breaks
import express, { type Express, type NextFunction, type Request, type Response } from 'express'
import { book, cancel } from './bookings.ts'
import { findPitches, pitchById, type PitchFilters } from './pitches.ts'
import { isDate, isWhole, wholeNumber } from './values.ts'

const MOST_NIGHTS = 28

const isKind = (value: unknown): value is PitchFilters['kind'] =>
  value === 'tent' || value === 'van' || value === 'cabin'

const invalid = (res: Response, field: string) => {
  res.status(400).json({ error: { code: 'invalid', field } })
}
const notFound = (res: Response) => {
  res.status(404).json({ error: { code: 'not_found' } })
}

/** The whole API. server.ts and try.ts call listen() on what it returns. */
export function createApp(): Express {
  const app = express()
  app.use(express.json())

  app.get('/health', (req, res) => {
    res.json({ status: 'open' })
  })

  // Task 1
  app.get('/pitches', async (req, res) => {
    const { kind, maxNightPence, power } = req.query
    const filters: PitchFilters = {}
    if (kind !== undefined) {
      if (!isKind(kind)) return invalid(res, 'kind')
      filters.kind = kind
    }
    if (maxNightPence !== undefined) {
      const most = wholeNumber(maxNightPence)
      if (most === null) return invalid(res, 'maxNightPence')
      filters.maxNightPence = most
    }
    if (power !== undefined) {
      if (power !== 'true' && power !== 'false') return invalid(res, 'power')
      filters.power = power === 'true'
    }
    res.json(await findPitches(filters))
  })

  app.get('/pitches/:id', async (req, res) => {
    const id = wholeNumber(req.params.id)
    const pitch = id === null ? null : await pitchById(id)
    if (!pitch) return notFound(res)
    res.json(pitch)
  })

  // Task 2
  app.post('/bookings', async (req, res) => {
    const { guestId, pitchId, arrives, nights } = req.body ?? {}
    if (!isWhole(guestId)) return invalid(res, 'guestId')
    if (!isWhole(pitchId)) return invalid(res, 'pitchId')
    if (!isDate(arrives)) return invalid(res, 'arrives')
    if (!isWhole(nights) || nights > MOST_NIGHTS) return invalid(res, 'nights')
    try {
      const answer = await book({ guestId, pitchId, arrives, nights })
      if ('problem' in answer) res.status(409).json({ error: { code: answer.problem } })
      else res.status(201).json(answer.stay)
    } catch (error) {
      if ((error as { sqlState?: string }).sqlState !== '23503') throw error
      notFound(res)
    }
  })

  // Task 3
  app.delete('/bookings/:id', async (req, res) => {
    const id = wholeNumber(req.params.id)
    if (id === null || !(await cancel(id))) return notFound(res)
    res.status(204).end()
  })

  app.use((error: unknown, req: Request, res: Response, next: NextFunction) => {
    if ((error as { status?: number }).status === 400) {
      res.status(400).json({ error: { code: 'invalid' } })
      return
    }
    console.error(error)
    res.status(500).json({ error: { code: 'internal' } })
  })

  return app
}

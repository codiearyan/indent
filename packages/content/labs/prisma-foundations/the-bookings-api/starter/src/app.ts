// Task 1: GET /pitches and GET /pitches/:id
// Task 2: POST /bookings
// Task 3: DELETE /bookings/:id, and what people hear when something breaks
import express, { type Express } from 'express'

/** The whole API. server.ts and try.ts call listen() on what it returns. */
export function createApp(): Express {
  const app = express()
  app.use(express.json())

  app.get('/health', (req, res) => {
    res.json({ status: 'open' })
  })

  // Task 1

  // Task 2

  // Task 3

  return app
}

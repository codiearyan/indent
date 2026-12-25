// Task 1: find tools
// Task 2: lend a tool
// Task 3: take a tool back, and one answer for everything that breaks
import express, { type Express } from 'express'
import { readJson } from './json.ts'
import { lend, takeBack } from './loans.ts'
import { findTools, toolById } from './tools.ts'
import { isDay } from './values.ts'

export function createApp(): Express {
  const app = express()
  app.use(readJson)

  // Task 1
  app.get('/tools', async (req, res) => {
    throw new Error('Not implemented')
  })

  app.get('/tools/:id', async (req, res) => {
    throw new Error('Not implemented')
  })

  // Task 2
  app.post('/loans', async (req, res) => {
    throw new Error('Not implemented')
  })

  // Task 3: the route, takeBack in src/loans.ts, and an error handler after all routes.
  app.post('/loans/:id/return', async (req, res) => {
    throw new Error('Not implemented')
  })

  return app
}

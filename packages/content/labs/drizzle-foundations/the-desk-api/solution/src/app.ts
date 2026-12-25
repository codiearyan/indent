// Task 1: find tools
// Task 2: lend a tool
// Task 3: take a tool back, and one answer for everything that breaks
import express, { type ErrorRequestHandler, type Express, type Response } from 'express'
import { brokenRule, FOREIGN_KEY } from './errors.ts'
import { readJson } from './json.ts'
import { lend, takeBack } from './loans.ts'
import { tools } from './schema.ts'
import { findTools, toolById } from './tools.ts'
import { isDay } from './values.ts'

const wholeNumber = (text: unknown): number | undefined =>
  typeof text === 'string' && /^\d+$/.test(text) ? Number(text) : undefined

const invalid = (res: Response, field: string) =>
  res.status(400).json({ error: { code: 'invalid', field } })

export function createApp(): Express {
  const app = express()
  app.use(readJson)

  // Task 1
  app.get('/tools', async (req, res) => {
    const kind = tools.kind.enumValues.find((one) => one === req.query.kind)
    if (req.query.kind !== undefined && kind === undefined) return invalid(res, 'kind')
    const maxDepositPence = wholeNumber(req.query.maxDepositPence)
    if (req.query.maxDepositPence !== undefined && maxDepositPence === undefined) {
      return invalid(res, 'maxDepositPence')
    }
    res.json(await findTools({ kind, maxDepositPence }))
  })

  app.get('/tools/:id', async (req, res) => {
    const id = wholeNumber(req.params.id)
    if (id === undefined) return invalid(res, 'id')
    const tool = await toolById(id)
    if (!tool) return res.status(404).json({ error: { code: 'not_found' } })
    res.json(tool)
  })

  // Task 2
  app.post('/loans', async (req, res) => {
    const { toolId, memberId, on, dueOn } = req.body ?? {}
    if (!Number.isInteger(toolId)) return invalid(res, 'toolId')
    if (!Number.isInteger(memberId)) return invalid(res, 'memberId')
    if (!isDay(on)) return invalid(res, 'on')
    if (!isDay(dueOn)) return invalid(res, 'dueOn')
    try {
      const answer = await lend({ toolId, memberId, on, dueOn })
      if ('problem' in answer) return res.status(409).json({ error: { code: answer.problem } })
      res.status(201).json(answer.loan)
    } catch (error) {
      if (brokenRule(error) !== FOREIGN_KEY) throw error
      res.status(404).json({ error: { code: 'not_found' } })
    }
  })

  // Task 3
  app.post('/loans/:id/return', async (req, res) => {
    const id = wholeNumber(req.params.id)
    if (id === undefined) return invalid(res, 'id')
    const on = req.body?.on
    if (!isDay(on)) return invalid(res, 'on')
    const answer = await takeBack(id, on)
    if ('loan' in answer) return res.json(answer.loan)
    const status = answer.problem === 'not_found' ? 404 : 409
    res.status(status).json({ error: { code: answer.problem } })
  })

  // Task 3
  const onError: ErrorRequestHandler = (error, _req, res, _next) => {
    console.error(error)
    res.status(500).json({ error: { code: 'internal' } })
  }
  app.use(onError)

  return app
}

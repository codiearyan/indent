import express, { type ErrorRequestHandler } from 'express'

// It stands before the routes, so all it hears of is a body that express.json() could not read.
const notJson: ErrorRequestHandler = (_error, _req, res, _next) => {
  res.status(400).json({ error: { code: 'invalid', field: 'body' } })
}

/** Puts the JSON of a request in req.body, and refuses a body that is not JSON. */
export const readJson = [express.json(), notJson]

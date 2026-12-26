// Starts the API on a free port, sends it what the campsite would, and prints the answers.
// Run it with npm run demo, after npm run setup.
import type { AddressInfo } from 'node:net'
import { createApp } from './src/app.ts'

const booking = { guestId: 1, pitchId: 2, arrives: '2026-08-14', nights: 2 }
const requests: [method: string, path: string, body?: unknown][] = [
  ['GET', '/health'],
  ['GET', '/pitches?kind=van&power=true'],
  ['GET', '/pitches?power=maybe'],
  ['GET', '/pitches/3'],
  ['GET', '/pitches/40'],
  ['POST', '/bookings', booking],
  ['POST', '/bookings', { ...booking, guestId: 2 }],
  ['POST', '/bookings', { ...booking, nights: 0 }],
  ['POST', '/bookings', { ...booking, pitchId: 40 }],
  ['DELETE', '/bookings/9'],
  ['DELETE', '/bookings/9']
]

const server = createApp().listen(0, '127.0.0.1', async () => {
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  for (const [method, path, body] of requests) {
    const res = await fetch(base + path, {
      method,
      headers: { 'content-type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body)
    })
    console.log(`${method} ${path} ${body === undefined ? '' : JSON.stringify(body)}`)
    const text = await res.text()
    console.log(`  ${res.status} ${text.startsWith('<') ? 'a page of HTML' : text.slice(0, 240)}\n`)
  }
  server.closeAllConnections()
  server.close()
})

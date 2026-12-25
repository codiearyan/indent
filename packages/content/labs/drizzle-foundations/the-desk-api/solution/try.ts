// The phone app of the members, played by a script. Run it with: npm run demo
import type { AddressInfo } from 'node:net'
import { createApp } from './src/app.ts'

const server = createApp().listen(0, '127.0.0.1')
await new Promise((resolve) => server.once('listening', resolve))
const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`

async function ask(method: string, path: string, body?: unknown) {
  const res = await fetch(base + path, {
    method,
    headers: { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body)
  })
  const text = await res.text()
  console.log(`${method} ${path}${body ? ` ${JSON.stringify(body)}` : ''}`)
  console.log(`  ${res.status} ${text.length > 300 ? `${text.slice(0, 300)} ...` : text}`)
}

const loan = { toolId: 2, memberId: 4, on: '2026-06-15', dueOn: '2026-06-22' }

try {
  await ask('GET', '/tools?kind=garden&maxDepositPence=3000')
  await ask('GET', '/tools?maxDepositPence=cheap')
  await ask('GET', '/tools/3')
  await ask('GET', '/tools/99')
  await ask('POST', '/loans', loan)
  await ask('POST', '/loans', loan)
  await ask('POST', '/loans', { ...loan, toolId: 99 })
  await ask('POST', '/loans/3/return', { on: '2026-06-20' })
  await ask('POST', '/loans/3/return', { on: '2026-06-21' })
} finally {
  server.close()
}

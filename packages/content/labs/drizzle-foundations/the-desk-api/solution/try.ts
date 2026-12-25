// The phone app of the members, played by a script. Run it with: npm run demo
import type { AddressInfo } from 'node:net'
import { createApp } from './src/app.ts'

// Express prints the whole stack of an error nobody answers. The short form below is enough here.
const app = createApp().set('env', 'test')
const server = app.listen(0, '127.0.0.1')
await new Promise((resolve) => server.once('listening', resolve))
const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`

/** An answer on one line, or the page Express makes of an error, without the lines about Express. */
const short = (text: string) =>
  text.includes('<pre>')
    ? text
        .replace(/^[^]*<pre>|<\/pre>[^]*$/g, '')
        .replaceAll('<br>', '\n')
        .replaceAll('&nbsp;', ' ')
        .replaceAll('&quot;', '"')
        .replaceAll('&#39;', "'")
        .split('\n')
        .filter((line) => !/node_modules|node:internal/.test(line))
        .join('\n ')
    : text.length > 300
      ? `${text.slice(0, 300)} ...`
      : text

console.log()
async function ask(method: string, path: string, body?: unknown) {
  console.log(`${method} ${path}${body ? ` ${JSON.stringify(body)}` : ''}`)
  const res = await fetch(base + path, {
    method,
    headers: { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(3000)
  }).catch(() => undefined)
  if (res) console.log(`  ${res.status} ${short(await res.text())}`)
  else
    console.log('  no answer within 3 seconds. Does every way through this route end in an answer?')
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

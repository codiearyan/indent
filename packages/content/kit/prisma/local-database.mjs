import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { connect } from 'node:net'
import { join } from 'node:path'
import { setFlagsFromString } from 'node:v8'
import { Worker } from 'node:worker_threads'

const FOLDER = '.indent'
const PORT_FILE = join(FOLDER, 'database.port')

function answers(port) {
  return new Promise((resolve) => {
    const socket = connect(port, '127.0.0.1')
    const done = (value) => {
      socket.destroy()
      resolve(value)
    }
    socket.once('connect', () => done(true)).once('error', () => done(false))
    socket.setTimeout(1000, () => done(false))
  })
}

/** The port of another program that has this database open: two at once would break its files. */
async function runningPort() {
  try {
    const port = Number(readFileSync(PORT_FILE, 'utf8'))
    return port > 0 && (await answers(port)) ? port : null
  } catch {
    return null
  }
}

/** In a thread of its own, because PostgreSQL keeps timers that would hold a finished script open. */
async function start() {
  // Node 24 now and then aborts with "Check failed: jit_page.has_value()" when it frees WebAssembly
  // code while another thread uses it, and PostgreSQL here is WebAssembly (nodejs/node#66366).
  setFlagsFromString('--no-wasm-code-gc')
  mkdirSync(FOLDER, { recursive: true })
  const worker = new Worker(new URL('./database-worker.mjs', import.meta.url), {
    workerData: join(FOLDER, 'database')
  })
  const port = await new Promise((resolve, reject) => {
    worker.once('message', resolve).once('error', reject)
  })
  worker.unref()
  writeFileSync(PORT_FILE, String(port))
  // Closed properly, or PostgreSQL recovers on the next start and skips ahead in its ids.
  process.once('beforeExit', () => {
    worker.ref()
    worker.postMessage('close')
  })
  process.once('exit', () => rmSync(PORT_FILE, { force: true }))
  return port
}

let port

/**
 * The address of the PostgreSQL that runs inside Node and keeps its files in this workspace. The
 * first program that asks starts it; one that asks meanwhile shares it.
 */
export async function localDatabase() {
  port ??= runningPort().then((running) => running ?? start())
  return `postgres://postgres:postgres@127.0.0.1:${await port}/postgres`
}

import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { connect } from 'node:net'
import { join } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'
import { setFlagsFromString } from 'node:v8'
import { Worker } from 'node:worker_threads'

const FOLDER = '.indent'
const FILES = join(FOLDER, 'database')
// "<process id> <port>" of the one program that has the files open. The port is added once it
// answers; a program whose line is gone has lost its database and stops.
const PORT_FILE = join(FOLDER, 'database.port')
const PATIENCE = 30_000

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

function readOwner() {
  try {
    return readFileSync(PORT_FILE, 'utf8')
  } catch {
    return ''
  }
}

function isRunning(pid) {
  try {
    return process.kill(pid, 0)
  } catch (error) {
    return error.code === 'EPERM'
  }
}

/** Makes this program the owner, or gives the port of the owner: two at once would break the files. */
async function claim() {
  mkdirSync(FOLDER, { recursive: true })
  const giveUp = Date.now() + PATIENCE
  for (;;) {
    try {
      writeFileSync(PORT_FILE, String(process.pid), { flag: 'wx' })
      return null
    } catch (error) {
      if (error.code !== 'EEXIST') throw error
    }
    const owner = readOwner()
    const [pid, port] = owner.split(' ').map(Number)
    const gone = pid > 0 && !isRunning(pid)
    if (!gone && port > 0 && (await answers(port))) return port
    // It is starting or closing, unless it crashed and its process id went to another program.
    if (!gone && Date.now() < giveUp) await sleep(50)
    else if (readOwner() === owner) rmSync(PORT_FILE, { force: true })
  }
}

function release() {
  if (Number(readOwner().split(' ')[0]) === process.pid) rmSync(PORT_FILE, { force: true })
}

/** In a thread of its own, because PostgreSQL keeps timers that would hold a finished script open. */
async function start() {
  // Node 24 now and then aborts with "Check failed: jit_page.has_value()" when it frees WebAssembly
  // code while another thread uses it, and PostgreSQL here is WebAssembly (nodejs/node#66366).
  setFlagsFromString('--no-wasm-code-gc')
  const worker = new Worker(new URL('./database-worker.mjs', import.meta.url), {
    workerData: FILES
  })
  const port = await new Promise((resolve, reject) => {
    worker.once('message', resolve).once('error', reject)
  })
  worker.unref()
  const owner = `${process.pid} ${port}`
  writeFileSync(PORT_FILE, owner)
  const watch = setInterval(() => {
    if (readOwner() === owner) return
    console.error('The database was emptied while this program ran. Start the program again.')
    process.exit(1)
  }, 100).unref()
  // Closed properly, or PostgreSQL recovers on the next start and skips ahead in its ids.
  process.once('beforeExit', () => {
    clearInterval(watch)
    worker.ref()
    worker.postMessage('close')
  })
  return port
}

async function open() {
  const running = await claim()
  if (running) return running
  process.once('exit', release)
  return start().catch((error) => {
    release()
    throw error
  })
}

let port

/**
 * The address of the PostgreSQL that runs inside Node and keeps its files in this workspace. The
 * first program that asks starts it; one that asks meanwhile shares it.
 * shortcut: it closes with the program that started it, so one that still shares it then gets a
 * connection error. Count the programs if issues ever run two short ones side by side.
 */
export async function localDatabase() {
  port ??= open()
  return `postgres://postgres:postgres@127.0.0.1:${await port}/postgres`
}

/** Starts the database over. A program that has it open stops first: its line goes before the files. */
export function emptyLocalDatabase() {
  rmSync(PORT_FILE, { force: true })
  rmSync(FILES, { recursive: true, force: true, maxRetries: 10 })
}

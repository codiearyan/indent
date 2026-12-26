import { parentPort, workerData } from 'node:worker_threads'
import { PGlite } from '@electric-sql/pglite'
import { PGLiteSocketServer } from '@electric-sql/pglite-socket'

const db = await PGlite.create(workerData)
const server = new PGLiteSocketServer({ db, host: '127.0.0.1', port: 0, maxConnections: 20 })
await server.start()
parentPort.once('message', async () => {
  await server.stop()
  await db.close()
  process.exit()
})
parentPort.postMessage(server.server.address().port)

// The API on a port of its own, until you press Ctrl+C. Run it with npm start.
import { createApp } from './src/app.ts'

const port = Number(process.env.PORT ?? 3000)
createApp().listen(port, '127.0.0.1', () => console.log(`Skylark listens on http://localhost:${port}`))

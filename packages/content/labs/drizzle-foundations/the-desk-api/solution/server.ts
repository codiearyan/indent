// Serves the desk API on this computer. Run npm run demo once first, so there is a library to serve.
import { createApp } from './src/app.ts'

const port = 4180
createApp().listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}/tools`))

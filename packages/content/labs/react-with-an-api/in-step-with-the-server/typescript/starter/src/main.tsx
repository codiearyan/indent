import { createRoot } from 'react-dom/client'
import { App } from './App.tsx'
// The studio's API runs on its own computer. Here a stand-in answers inside the page instead: see
// server/standIn.ts, and server/settings.ts to make it slow or make it fail.
import '../server/standIn.ts'

createRoot(document.getElementById('root')!).render(<App />)

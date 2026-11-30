import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './App.css' // before the components, so each component's own CSS can refine it
import App from './App.tsx'

// After a new deploy the old hashed chunks are gone. A tab opened before the deploy then fails
// to load a scene; reloading once fetches the new page and its chunks.
window.addEventListener('vite:preloadError', (event) => {
  try {
    const last = Number(window.sessionStorage.getItem('preload-reload') ?? 0)
    if (Date.now() - last < 30_000) return // already tried just now: show the normal error
    window.sessionStorage.setItem('preload-reload', String(Date.now()))
  } catch {
    return
  }
  event.preventDefault()
  window.location.reload()
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { loadContent } from './data/store'
import './styles/globals.css'

async function start() {
  const isAdmin = /^\/admin(\/|$)/.test(window.location.pathname)
  // The site reads its content at import time, so load the content first
  if (!isAdmin) await loadContent()
  const { default: Root } = isAdmin ? await import('./admin/AdminApp') : await import('./App')

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <Root />
    </StrictMode>,
  )
}

start()

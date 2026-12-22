import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ToastProvider } from './lib'
import './docs/docs.css'
import { App } from './docs/App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <App />
    </ToastProvider>
  </StrictMode>,
)

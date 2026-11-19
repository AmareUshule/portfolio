import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.tsx'
import { endInitialLoad } from './lib/firstLoad'
import './styles/index.css'

const root = document.getElementById('root')!

const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)

if (root.hasChildNodes()) {
  // Prerendered page: attach to the existing markup instead of rebuilding it.
  hydrateRoot(root, app)
} else {
  // No prerendered HTML (for example a draft URL): nothing to protect, so animations may play.
  endInitialLoad()
  createRoot(root).render(app)
}

import { StrictMode } from 'react'
import { hydrateRoot, createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { AppProvider } from './store.jsx'
import { EditorialClock } from './lib/EditorialClock.jsx'

const el = document.getElementById('root')

const tree = (
  <StrictMode>
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AppProvider>
        <EditorialClock initialTime={Number(el.dataset.editorialTime) || Date.now()}>
          <App />
        </EditorialClock>
      </AppProvider>
    </BrowserRouter>
  </StrictMode>
)

// Prerendered HTML is present in production, so hydrate it; in dev there is
// nothing to hydrate and we mount fresh.
if (el.hasChildNodes() && el.dataset.prerendered === 'true') {
  hydrateRoot(el, tree)
} else {
  createRoot(el).render(tree)
}

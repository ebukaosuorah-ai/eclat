import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom/server'
import App from './App.jsx'
import { AppProvider } from './store.jsx'
import { EditorialClock } from './lib/EditorialClock.jsx'

/** Called by prerender.js once per route at build time. */
export function render(url, editorialTime = Date.now()) {
  return renderToString(
    <StaticRouter location={url} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AppProvider>
        <EditorialClock initialTime={editorialTime}>
          <App />
        </EditorialClock>
      </AppProvider>
    </StaticRouter>,
  )
}

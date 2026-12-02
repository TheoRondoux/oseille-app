import { useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { defaultApiConfig, isConfigComplete, isDemoMode, loadApiConfig, parseApiConfig } from './api/apiConfig'
import Nav from './components/Nav/Nav'
import SplashScreen from './components/SplashScreen'
import { AccountsProvider } from './context/AccountsContext'
import { ExpensesProvider } from './context/ExpensesContext'
import Home from './pages/Home'
import Accounts from './pages/Accounts'
import Automations from './pages/Automations'
import Settings from './pages/Settings'
import Setup from './pages/Setup'
import Welcome from './pages/Welcome'

// The app only starts once the API is configured (every required endpoint set) or the demo is on.
// Until then, only the welcome and setup pages are reachable. Both read the browser storage once:
// saving a config or enabling the demo reloads the page.
export default function App() {
  const [{ demo, saved }] = useState(() => ({ demo: isDemoMode(), saved: loadApiConfig() }))
  const location = useLocation()
  // A config imported from the welcome page arrives through the navigation state.
  const imported = parseApiConfig((location.state as { config?: unknown } | null)?.config)
  const setup = <Setup initial={imported ?? saved ?? defaultApiConfig()} editing={isConfigComplete(saved)} />

  if (!demo && !isConfigComplete(saved)) {
    return (
      <Routes>
        {/* A saved but incomplete config (e.g. a new required endpoint) goes straight back to the setup. */}
        <Route path="/" element={saved ? <Navigate to="/setup" replace /> : <Welcome />} />
        <Route path="/setup" element={setup} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    )
  }

  return (
    <Routes>
      <Route path="/setup" element={demo ? <Navigate to="/settings" replace /> : setup} />
      <Route path="*" element={<AppShell />} />
    </Routes>
  )
}

function AppShell() {
  const location = useLocation()

  return (
    <AccountsProvider>
      <ExpensesProvider>
        <div className="flex min-h-screen max-md:flex-col">
          <SplashScreen />
          <Nav />
          <main className="flex min-w-0 flex-1 flex-col gap-6 px-10 py-8 max-md:px-4 max-md:pb-[calc(7rem+env(safe-area-inset-bottom))] max-md:pt-5">
            {/* Keyed by path so each page replays its entrance animation on navigation. */}
            <div key={location.pathname} className="flex min-w-0 flex-col gap-6 animate-page-in">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/accounts" element={<Accounts />} />
                <Route path="/automations" element={<Automations />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>
          </main>
        </div>
      </ExpensesProvider>
    </AccountsProvider>
  )
}

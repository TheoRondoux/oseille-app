import { useEffect, useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import {
  defaultApiConfig,
  fetchServerState,
  isConfigComplete,
  isDemoMode,
  parseApiConfig,
  setActiveConfig,
  type ServerState,
} from './api/apiConfig'
import { canUse } from './api'
import { DEFAULT_PREFERENCES, readDemoPreferences, setPreferences } from './api/preferences'
import Nav from './components/Nav/Nav'
import PullToRefresh from './components/PullToRefresh'
import SplashScreen from './components/SplashScreen'
import Button from './components/ui/Button'
import { AccountsProvider } from './context/AccountsContext'
import { ExpensesProvider } from './context/ExpensesContext'
import { ServerStateContext } from './context/ServerStateContext'
import Home from './pages/Home'
import Accounts from './pages/Accounts'
import Automations from './pages/Automations'
import BankGap from './pages/BankGap'
import Settings from './pages/Settings'
import Setup from './pages/Setup'
import Welcome from './pages/Welcome'

type Load = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; state: ServerState }

// The API config lives on the Oseille server, shared by every device. The app only starts once it is complete
// (every required endpoint set) or the demo is on (this device only). Until then, only the welcome and setup
// pages are reachable. Saving a config or enabling the demo reloads the page.
export default function App() {
  const demo = isDemoMode()
  const [load, setLoad] = useState<Load>(() => {
    if (!demo) return { status: 'loading' }
    const preferences = readDemoPreferences()
    setPreferences(preferences)
    return { status: 'ready', state: { ...DEMO_STATE, preferences } }
  })

  useEffect(() => {
    if (demo) return
    fetchServerState()
      .then((state) => {
        setActiveConfig(state.config)
        setPreferences(state.preferences)
        setLoad({ status: 'ready', state })
      })
      .catch((e: Error) => setLoad({ status: 'error', message: e.message }))
  }, [demo])

  if (load.status === 'loading') return <StartupScreen />
  if (load.status === 'error') return <StartupScreen error={load.message} />

  return (
    <ServerStateContext.Provider value={load.state}>
      <AppRoutes state={load.state} demo={demo} />
    </ServerStateContext.Provider>
  )
}

const DEMO_STATE: ServerState = { config: null, auth: { type: 'none', header: null }, baseUrl: null, preferences: DEFAULT_PREFERENCES }

function AppRoutes({ state, demo }: { state: ServerState; demo: boolean }) {
  const location = useLocation()
  const saved = state.config
  // Without OSEILLE_API_BASE_URL the API cannot be reached: the setup page says how to set it.
  const ready = isConfigComplete(saved) && state.baseUrl !== null
  // A config imported from the welcome page arrives through the navigation state.
  const imported = parseApiConfig((location.state as { config?: unknown } | null)?.config)
  const setup = (
    <Setup
      initial={imported ?? saved ?? defaultApiConfig()}
      auth={state.auth}
      baseUrl={state.baseUrl}
      editing={ready}
    />
  )

  if (!demo && !ready) {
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

function StartupScreen({ error }: { error?: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <img src="/favicon.svg" alt="" className={`size-20 ${error ? '' : 'motion-safe:animate-pulse'}`} />
      {error ? (
        <>
          <p role="alert" className="max-w-md text-sm text-err-ink">
            Impossible de lire la configuration du serveur Oseille : {error}
          </p>
          <Button variant="ghost" onClick={() => window.location.reload()}>
            Réessayer
          </Button>
        </>
      ) : (
        <span className="sr-only" role="status">
          Chargement…
        </span>
      )}
    </div>
  )
}

function AppShell() {
  const location = useLocation()

  return (
    <AccountsProvider>
      <ExpensesProvider>
        <div className="flex min-h-screen max-md:flex-col">
          <SplashScreen />
          <PullToRefresh />
          <Nav />
          <main className="flex min-w-0 flex-1 flex-col gap-6 px-10 py-8 max-md:px-4 max-md:pb-[calc(7rem+env(safe-area-inset-bottom))] max-md:pt-5">
            {/* Keyed by path so each page replays its entrance animation on navigation. */}
            <div key={location.pathname} className="flex min-w-0 flex-col gap-6 animate-page-in">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/accounts" element={<Accounts />} />
                <Route path="/bank-gap" element={<BankGap />} />
                <Route
                  path="/automations"
                  element={canUse('listAutomations') ? <Automations /> : <Navigate to="/" replace />}
                />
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

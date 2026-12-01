import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Nav from './components/Nav/Nav'
import SplashScreen from './components/SplashScreen'
import Home from './pages/Home'
import Accounts from './pages/Accounts'
import Automations from './pages/Automations'
import Settings from './pages/Settings'

export default function App() {
  const location = useLocation()

  return (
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
  )
}

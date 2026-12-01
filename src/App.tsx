import { Navigate, Route, Routes } from 'react-router-dom'
import Nav from './components/Nav/Nav'
import Home from './pages/Home'
import Accounts from './pages/Accounts'
import Automations from './pages/Automations'
import Settings from './pages/Settings'

export default function App() {
  return (
    <div className="flex min-h-screen max-md:flex-col">
      <Nav />
      <main className="flex min-w-0 flex-1 flex-col gap-6 px-10 py-8 max-md:px-4 max-md:pb-28 max-md:pt-5">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/accounts" element={<Accounts />} />
          <Route path="/automations" element={<Automations />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}

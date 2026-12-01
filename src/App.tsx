import { Navigate, Route, Routes } from 'react-router-dom'
import Nav from './components/Nav/Nav'
import Accueil from './pages/Accueil'
import Comptes from './pages/Comptes'
import Automatisations from './pages/Automatisations'
import Parametres from './pages/Parametres'

export default function App() {
  return (
    <div className="flex min-h-screen max-md:flex-col">
      <Nav />
      <main className="flex min-w-0 flex-1 flex-col gap-6 px-10 py-8 max-md:px-4 max-md:pb-28 max-md:pt-5">
        <Routes>
          <Route path="/" element={<Accueil />} />
          <Route path="/comptes" element={<Comptes />} />
          <Route path="/automatisations" element={<Automatisations />} />
          <Route path="/parametres" element={<Parametres />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}

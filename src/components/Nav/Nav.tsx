import { NavLink } from 'react-router-dom'

// Labels are French (UI text); routes are English (code).
const ITEMS = [
  { to: '/', label: 'Accueil', icon: 'M5 12l-2 0l9 -9l9 9l-2 0M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-7M9 21v-6a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v6' },
  { to: '/accounts', label: 'Comptes', icon: 'M17 8v-3a1 1 0 0 0 -1 -1h-10a2 2 0 0 0 0 4h12a1 1 0 0 1 1 1v3M4 6v12a2 2 0 0 0 2 2h12a1 1 0 0 0 1 -1v-3M20 12v4h-4a2 2 0 0 1 0 -4h4' },
  { to: '/automations', label: 'Automatisations', icon: 'M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -4v4h4M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4' },
  { to: '/settings', label: 'Paramètres', icon: 'M9 12a3 3 0 1 0 6 0a3 3 0 0 0 -6 0M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0 -18' },
]

export default function Nav() {
  return (
    <nav
      aria-label="Navigation principale"
      className="flex w-[232px] shrink-0 flex-col gap-1 bg-nav px-4 py-7 max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-10 max-md:w-auto max-md:flex-row max-md:justify-around max-md:p-2"
    >
      <img src="/logo-oseille-fond-sombre.svg" alt="Oseille" className="mb-6 w-full px-3 max-md:hidden" />
      {ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/'}
          className={({ isActive }) =>
            `flex items-center gap-2.5 rounded-[10px] px-3 py-2.5 font-medium max-md:flex-1 max-md:flex-col max-md:justify-center max-md:px-1 max-md:py-2 max-md:text-xs ${
              isActive ? 'bg-[linear-gradient(135deg,#15803D_0%,#15803D_45%,#A3E635_100%)] text-white' : 'text-line'
            }`
          }
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={item.icon} />
          </svg>
          <span>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}

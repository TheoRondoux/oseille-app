import { IconHome, IconRefresh, IconScale, IconSettings, IconWallet } from '@tabler/icons-react'
import { NavLink } from 'react-router-dom'
import { canUse } from '../../api'

// Labels are French (UI text); routes are English (code).
const ITEMS = [
  { to: '/', label: 'Accueil', Icon: IconHome },
  { to: '/accounts', label: 'Comptes', Icon: IconWallet },
  { to: '/bank-gap', label: 'Écart', Icon: IconScale },
  // Hidden when the optional "Lister les automatisations" action is not configured (see App's routes).
  { to: '/automations', label: 'Automatisations', Icon: IconRefresh, hidden: () => !canUse('listAutomations') },
  { to: '/settings', label: 'Paramètres', Icon: IconSettings },
]

export default function Nav() {
  return (
    <nav
      aria-label="Navigation principale"
      className="flex w-[232px] shrink-0 flex-col gap-1 bg-nav px-4 py-7 max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-10 max-md:w-auto max-md:flex-row max-md:justify-around max-md:pt-2 max-md:pr-[max(0.75rem,env(safe-area-inset-right))] max-md:pb-[max(0.5rem,env(safe-area-inset-bottom))] max-md:pl-[max(0.75rem,env(safe-area-inset-left))]"
    >
      <img src="/logo-oseille-fond-sombre.svg" alt="Oseille" className="mb-6 w-full px-3 max-md:hidden" />
      {ITEMS.filter((item) => !item.hidden?.()).map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/'}
          className={({ isActive }) =>
            `flex items-center gap-2.5 rounded-[10px] px-3 py-2.5 font-medium max-md:flex-1 max-md:flex-col max-md:justify-center max-md:px-1 max-md:py-2 max-md:text-xs ${
              isActive ? 'bg-brand-gradient text-white' : 'text-nav-ink'
            }`
          }
        >
          <item.Icon size={20} aria-hidden="true" />
          <span>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}

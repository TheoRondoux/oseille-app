import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { AccountsProvider } from './context/AccountsContext'
import { ExpensesProvider } from './context/ExpensesContext'
import './index.css'

const queryClient = new QueryClient({
  defaultOptions: {
    // No automatic reloading: data is fetched once and refreshed only after an action that changes it.
    queries: { staleTime: Infinity, refetchOnWindowFocus: false, refetchOnReconnect: false },
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AccountsProvider>
        <ExpensesProvider>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </ExpensesProvider>
      </AccountsProvider>
    </QueryClientProvider>
  </StrictMode>,
)

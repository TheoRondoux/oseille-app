import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './index.css'
import { initTheme } from './hooks/useTheme'

initTheme()

const queryClient = new QueryClient({
  defaultOptions: {
    // No automatic reloading: data is fetched once and refreshed only after an action that changes it.
    queries: { staleTime: Infinity, refetchOnWindowFocus: false, refetchOnReconnect: false },
  },
})

// The accounts and movements providers live in App: they only start once the API is configured.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)

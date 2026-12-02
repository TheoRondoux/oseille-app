// The backend the app talks to: demo data in demo mode, the user's API otherwise.
// Both are chosen once at start-up: saving a config or enabling the demo reloads the page.
import { isDemoMode } from './apiConfig'
import { httpApi } from './http'
import { mockApi } from './mock'
import type { Api } from './types'

export const api: Api = isDemoMode() ? mockApi : httpApi

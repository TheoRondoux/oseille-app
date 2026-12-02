// The backend the app talks to: demo data in demo mode, the user's API otherwise.
// Both are chosen once at start-up: saving a config or enabling the demo reloads the page.
import { getActiveConfig, isDemoMode } from './apiConfig'
import type { EndpointKey } from './endpoints'
import { httpApi } from './http'
import { mockApi } from './mock'
import type { Api } from './types'

export const api: Api = isDemoMode() ? mockApi : httpApi

// Whether an action can be used: the demo has them all; the user's API only those configured on the setup
// page. Optional actions that are not configured are hidden or disabled rather than failing when used.
// The config only changes through a page reload, so this needs no subscription.
export function canUse(key: EndpointKey): boolean {
  return isDemoMode() || Boolean(getActiveConfig()?.endpoints[key]?.path.trim())
}

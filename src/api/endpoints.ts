// The actions the app knows how to call. The user maps each one to a method and a path of their API on the
// setup page; the defaults match the reference contract (docs/connecter-mon-api.md).
// The request and response formats of each action are fixed by the app: only where to send it is configurable.

export const HTTP_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as const
export type HttpMethod = (typeof HTTP_METHODS)[number]

export type EndpointKey =
  | 'listSpendings'
  | 'createSpending'
  | 'balance'
  | 'categories'
  | 'createCategory'
  | 'reconcileSpending'
  | 'updateSpending'
  | 'listAutomations'
  | 'toggleAutomation'

export interface EndpointParam {
  name: string // used as {name} in the path
  description: string
}

export interface EndpointDefinition {
  key: EndpointKey
  label: string // shown in the endpoint list, e.g. "Lister les mouvements"
  required: boolean // the app cannot start without it
  method: HttpMethod // default method
  path: string // default path, relative to the base URL
  params: EndpointParam[] // placeholders the app can fill in the path
}

const ACCOUNT_PARAM: EndpointParam = { name: 'account', description: 'compte : main ou savings' }

export const ENDPOINTS: EndpointDefinition[] = [
  {
    key: 'listSpendings',
    label: 'Lister les mouvements',
    required: true,
    method: 'GET',
    path: '/spendings?account={account}',
    params: [ACCOUNT_PARAM],
  },
  {
    key: 'createSpending',
    label: 'Ajouter un mouvement',
    required: true,
    method: 'POST',
    path: '/spendings',
    params: [],
  },
  {
    key: 'balance',
    label: 'Lire les soldes',
    required: true,
    method: 'GET',
    path: '/spendings/balance?account={account}',
    params: [ACCOUNT_PARAM],
  },
  {
    key: 'categories',
    label: 'Lister les catégories',
    required: true,
    method: 'GET',
    path: '/categories',
    params: [],
  },
  {
    key: 'createCategory',
    label: 'Ajouter une catégorie',
    required: false,
    method: 'POST',
    path: '/categories',
    params: [],
  },
  {
    key: 'reconcileSpending',
    label: 'Pointer un mouvement',
    required: false,
    method: 'PATCH',
    path: '/spendings',
    params: [{ name: 'id', description: 'identifiant du mouvement' }],
  },
  {
    key: 'updateSpending',
    label: 'Modifier un mouvement',
    required: false,
    method: 'PUT',
    path: '/spendings',
    params: [{ name: 'id', description: 'identifiant du mouvement' }],
  },
  {
    key: 'listAutomations',
    label: 'Lister les automatisations',
    required: false,
    method: 'GET',
    path: '/automatisations',
    params: [],
  },
  {
    key: 'toggleAutomation',
    label: 'Activer une automatisation',
    required: false,
    method: 'PATCH',
    path: '/automatisations',
    params: [{ name: 'id', description: "identifiant de l'automatisation" }],
  },
]

export const ENDPOINT_KEYS = ENDPOINTS.map((e) => e.key)

export function getEndpoint(key: EndpointKey): EndpointDefinition {
  return ENDPOINTS.find((e) => e.key === key)!
}

// Placeholders written as {name} in a path.
export function pathParams(path: string): string[] {
  return [...path.matchAll(/\{(\w+)\}/g)].map((m) => m[1])
}

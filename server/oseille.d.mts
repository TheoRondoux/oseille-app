// Types of server/oseille.mjs, for vite.config.ts.
import type { IncomingMessage, ServerResponse } from 'node:http'

export interface OseilleAuth {
  type: 'basic' | 'apiKey' | 'none'
  header: string | null
  value: string | null
}

export function readAuth(env: Record<string, string | undefined>): OseilleAuth

export function readBaseUrl(env: Record<string, string | undefined>): string | null

export function createOseilleHandler(options: {
  configFile: string
  env?: Record<string, string | undefined>
  log?: Pick<Console, 'warn' | 'error'>
}): (req: IncomingMessage, res: ServerResponse, next: () => void) => Promise<void>

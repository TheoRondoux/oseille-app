import type { HttpMethod } from '../../../api/endpoints'

const TONES: Record<HttpMethod, string> = {
  GET: 'bg-tint text-brand',
  POST: 'bg-blue-bg text-blue-ink',
  PUT: 'bg-warn-bg text-warn-ink',
  PATCH: 'bg-violet-bg text-violet-ink',
  DELETE: 'bg-err-bg text-err-ink',
}

export default function MethodBadge({ method }: { method: HttpMethod }) {
  return (
    <span className={`inline-block rounded-md px-1.5 py-0.5 font-mono text-xs font-bold ${TONES[method]}`}>{method}</span>
  )
}

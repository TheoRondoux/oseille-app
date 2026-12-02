import type { HttpMethod } from '../../../api/endpoints'

const TONES: Record<HttpMethod, string> = {
  GET: 'bg-[#dcfce7] text-brand',
  POST: 'bg-[#dbeafe] text-[#1e40af]',
  PUT: 'bg-warn-bg text-warn-ink',
  PATCH: 'bg-[#ede9fe] text-[#5b21b6]',
  DELETE: 'bg-err-bg text-err-ink',
}

export default function MethodBadge({ method }: { method: HttpMethod }) {
  return (
    <span className={`inline-block rounded-md px-1.5 py-0.5 font-mono text-xs font-bold ${TONES[method]}`}>{method}</span>
  )
}

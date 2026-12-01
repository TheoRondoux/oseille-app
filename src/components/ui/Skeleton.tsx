import type { HTMLAttributes } from 'react'

// Placeholder block shown while data loads. Size it with className (e.g. "h-4 w-24").
// Decorative only: the loading state is announced by the container (aria-busy) or not at all.
export default function Skeleton({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div aria-hidden="true" className={`motion-safe:animate-pulse rounded-md bg-mint ${className}`} {...props} />
}

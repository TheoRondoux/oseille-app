import Button from './Button'

interface Props {
  page: number // 1-based
  pageCount: number
  onPageChange: (page: number) => void
}

// Previous/next controls with a "page x sur y" indicator. Renders nothing when there is one page or less.
export default function Pagination({ page, pageCount, onPageChange }: Props) {
  if (pageCount <= 1) return null

  return (
    <nav aria-label="Pagination" className="mt-4 flex items-center justify-between gap-3">
      <Button variant="ghost" onClick={() => onPageChange(page - 1)} disabled={page <= 1}>
        Précédent
      </Button>
      <span className="text-[13px] text-ink-soft">
        Page {page} sur {pageCount}
      </span>
      <Button variant="ghost" onClick={() => onPageChange(page + 1)} disabled={page >= pageCount}>
        Suivant
      </Button>
    </nav>
  )
}

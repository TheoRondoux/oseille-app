import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react'
import Button from './Button'

interface Props {
  page: number // 1-based
  pageCount: number
  onPageChange: (page: number) => void
  pageSize: number
  pageSizes: number[]
  onPageSizeChange: (size: number) => void
}

// One compact bar: rows per page, previous / "page x sur y" / next, all grouped together.
// The rows-per-page select stays visible even when there is a single page. Aligned to the end on desktop.
// Previous / page / next never wrap apart: on mobile they take their own full-width line.
export default function Pagination({ page, pageCount, onPageChange, pageSize, pageSizes, onPageSizeChange }: Props) {
  return (
    <nav aria-label="Pagination" className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3 text-[13px] md:justify-end">
      <label className="flex items-center gap-2 font-medium text-ink">
        Lignes par page
        <select
          className="rounded-[10px] border border-line bg-surface px-2.5 py-1.5 text-[13px] text-ink outline-none focus:border-brand"
          value={pageSize}
          onChange={(e) => onPageSizeChange(Number(e.target.value))}
        >
          {pageSizes.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
      </label>
      <div className="flex items-center gap-2 max-md:w-full max-md:justify-between">
        <Button variant="ghost" className="px-3 py-1.5 text-[13px]" aria-label="Page précédente" onClick={() => onPageChange(page - 1)} disabled={page <= 1}>
          <IconChevronLeft size={18} aria-hidden="true" />
        </Button>
        <span className="whitespace-nowrap text-ink-soft">
          Page {page} sur {pageCount}
        </span>
        <Button variant="ghost" className="px-3 py-1.5 text-[13px]" aria-label="Page suivante" onClick={() => onPageChange(page + 1)} disabled={page >= pageCount}>
          <IconChevronRight size={18} aria-hidden="true" />
        </Button>
      </div>
    </nav>
  )
}

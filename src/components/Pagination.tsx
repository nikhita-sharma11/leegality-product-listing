import { pageItems } from '../lib/pageItems'

interface Props {
  currentPage: number
  totalPages: number
  onChange: (page: number) => void
  label?: string
  itemName?: string
}

export function Pagination({ currentPage, totalPages, onChange, label = 'Pagination', itemName = 'Page' }: Props) {
  if (totalPages <= 1) return null

  return (
    <nav className="pagination" aria-label={label}>
      <button type="button" disabled={currentPage === 1} onClick={() => onChange(currentPage - 1)}>
        ← Previous
      </button>
      {pageItems(currentPage, totalPages).map((page) => (
        <button
          key={page}
          type="button"
          aria-label={`${itemName} ${page}`}
          aria-current={page === currentPage ? 'page' : undefined}
          onClick={() => onChange(page)}
        >
          {page}
        </button>
      ))}
      <button type="button" disabled={currentPage === totalPages} onClick={() => onChange(currentPage + 1)}>
        Next →
      </button>
    </nav>
  )
}

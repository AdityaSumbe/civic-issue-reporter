import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function Pagination({
  page,
  totalPages,
  totalElements,
  onPageChange,
  loading = false,
}) {
  if (totalPages <= 1) return null

  const buttonClass = `flex items-center gap-2
    border border-slate-200 bg-white rounded-lg
    px-3 py-2 text-sm hover:bg-slate-100
    disabled:opacity-40 cursor-pointer`

  return (
    <div className="flex flex-wrap items-center
      justify-between gap-4 mt-6">

      <p className="text-sm text-slate-500">
        {totalElements} records · Page {page + 1} of {totalPages}
      </p>

      <div className="flex gap-2">

        <button
          disabled={page === 0 || loading}
          onClick={() => onPageChange(page - 1)}
          className={buttonClass}
        >
          <ChevronLeft size={17} />
          Previous
        </button>

        <button
          disabled={page >= totalPages - 1 || loading}
          onClick={() => onPageChange(page + 1)}
          className={buttonClass}
        >
          Next
          <ChevronRight size={17} />
        </button>

      </div>

    </div>
  )
}
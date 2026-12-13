import { useEffect, useState } from 'react'
import { Search, RefreshCw, FilterX } from 'lucide-react'

import api from '../../api/axios'

import {
  getAllIssues,
  getOverdueIssues,
} from '../../api/issueApi'

import { getErrorMessage } from '../../utils/errorUtils'

import PageHeader from './PageHeader'
import LoadingSpinner from './LoadingSpinner'
import EmptyState from './EmptyState'
import IssueCard from './IssueCard'
import Pagination from './Pagination'

const statuses = [
  'OPEN',
  'ASSIGNED',
  'IN_PROGRESS',
  'RESOLVED',
  'VERIFIED',
  'REOPENED',
  'REJECTED',
]

const priorities = [
  'LOW',
  'MEDIUM',
  'HIGH',
  'CRITICAL',
]

const initialFilters = {
  search: '',
  status: '',
  priority: '',
  categoryId: '',
}

const inputClass = `w-full border border-slate-300
  bg-white rounded-lg px-3 py-3 text-sm
  outline-none focus:border-blue-500
  focus:ring-2 focus:ring-blue-100`

export default function IssueList({
  title,
  description,
  basePath,
  overdueOnly = false,
}) {
  const [filters, setFilters] = useState(initialFilters)
  const [appliedFilters, setAppliedFilters] =
    useState(initialFilters)

  const [categories, setCategories] = useState([])
  const [categoryError, setCategoryError] = useState(null)

  const [page, setPage] = useState(0)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    if (overdueOnly) return

    const controller = new AbortController()

    async function loadCategories() {
      try {
        const response = await api.get('/categories', {
          signal: controller.signal,
        })

        if (!controller.signal.aborted) {
          setCategories(response.data)
          setCategoryError(null)
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setCategoryError(getErrorMessage(error))
        }
      }
    }

    loadCategories()

    return () => controller.abort()
  }, [overdueOnly])

  useEffect(() => {
    const controller = new AbortController()

    async function loadIssues() {
      setLoading(true)
      setError(null)

      try {
        const params = {
          page,
          size: 9,
          sort: overdueOnly
            ? 'dueAt,asc'
            : 'createdAt,desc',
        }

        if (!overdueOnly) {
          Object.entries(appliedFilters).forEach(
            ([key, value]) => {
              if (value) {
                params[key] = value
              }
            }
          )
        }

        const data = overdueOnly
          ? await getOverdueIssues(
              params,
              controller.signal
            )
          : await getAllIssues(
              params,
              controller.signal
            )

        if (!controller.signal.aborted) {
          setResult(data)
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(getErrorMessage(error))
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadIssues()

    return () => controller.abort()
  }, [page, appliedFilters, overdueOnly, refreshKey])

  function handleChange(event) {
    const { name, value } = event.target

    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  function applyFilters(event) {
    event.preventDefault()

    setPage(0)

    setAppliedFilters({
      ...filters,
      search: filters.search.trim(),
    })
  }

  function resetFilters() {
    setFilters(initialFilters)
    setAppliedFilters(initialFilters)
    setPage(0)
  }

  function refresh() {
    setRefreshKey((value) => value + 1)
  }

  return (
    <>
      <PageHeader
        title={title}
        description={description}
      >
        <button
          type="button"
          onClick={refresh}
          disabled={loading}
          className="flex items-center gap-2
            bg-white border border-slate-200
            rounded-lg px-4 py-3 text-sm
            hover:bg-slate-100 cursor-pointer
            disabled:opacity-50"
        >
          <RefreshCw
            size={18}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh
        </button>
      </PageHeader>

      {!overdueOnly && (
        <form
          onSubmit={applyFilters}
          className="bg-white border border-slate-200
            rounded-xl p-5 mb-6 space-y-4"
        >
          <div className="relative">
            <Search
              size={19}
              className="absolute left-3 top-3.5
                text-slate-400"
            />

            <input
              name="search"
              aria-label="Search issues"
              value={filters.search}
              onChange={handleChange}
              placeholder="Search issues..."
              maxLength={200}
              className={`${inputClass} pl-10`}
            />
          </div>

          <div className="grid grid-cols-1
            sm:grid-cols-2 xl:grid-cols-3 gap-4">

            <div>
              <label htmlFor="filter-status"
                className="block text-sm font-medium mb-2">
                Status
              </label>

              <select
                id="filter-status"
                name="status"
                value={filters.status}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="">All Statuses</option>

                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status.replaceAll('_', ' ')}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-priority"
                className="block text-sm font-medium mb-2">
                Priority
              </label>

              <select
                id="filter-priority"
                name="priority"
                value={filters.priority}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="">All Priorities</option>

                {priorities.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-category"
                className="block text-sm font-medium mb-2">
                Category
              </label>

              <select
                id="filter-category"
                name="categoryId"
                value={filters.categoryId}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="">All Categories</option>

                {categories.map((category) => (
                  <option
                    key={category.id}
                    value={category.id}
                  >
                    {category.name}
                  </option>
                ))}
              </select>

              {categoryError && (
                <p className="text-xs text-red-600 mt-2">
                  Categories unavailable: {categoryError}
                </p>
              )}
            </div>

          </div>

          <div className="flex flex-wrap gap-3">

            <button
              type="submit"
              className="flex items-center gap-2
                bg-blue-600 text-white rounded-lg
                px-5 py-2.5 text-sm font-medium
                hover:bg-blue-700 cursor-pointer"
            >
              <Search size={17} />
              Apply Filters
            </button>

            <button
              type="button"
              onClick={resetFilters}
              className="flex items-center gap-2
                border border-slate-200 rounded-lg
                px-5 py-2.5 text-sm cursor-pointer
                hover:bg-slate-100"
            >
              <FilterX size={17} />
              Reset
            </button>

          </div>
        </form>
      )}

      {overdueOnly && (
        <div className="bg-red-50 border border-red-200
          rounded-xl p-4 mb-6 text-sm text-red-700">

          These issues have exceeded their resolution
          deadlines and require attention.

        </div>
      )}

      {loading ? (
        <LoadingSpinner message="Loading issues..." />
      ) : error ? (
        <div role="alert"
          className="bg-red-50 border border-red-200
            rounded-xl p-5 text-red-700">

          <p>{error}</p>

          <button
            onClick={refresh}
            className="mt-3 bg-red-600 text-white
              rounded-lg px-4 py-2 cursor-pointer"
          >
            Try Again
          </button>

        </div>
      ) : !result?.content?.length ? (
        <div className="bg-white border
          border-slate-200 rounded-xl">

          <EmptyState
            title={
              overdueOnly
                ? 'No overdue issues'
                : 'No matching issues'
            }
            description={
              overdueOnly
                ? 'There are no active issues past their deadline.'
                : 'Try changing the search or filters.'
            }
          />

        </div>
      ) : (
        <>
          <p className="text-sm text-slate-500 mb-4">
            {result.totalElements} issues found
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2
            2xl:grid-cols-3 gap-5">

            {result.content.map((issue) => (
              <IssueCard
                key={issue.id}
                issue={issue}
                basePath={basePath}
              />
            ))}

          </div>

          <Pagination
            page={page}
            totalPages={result.totalPages}
            totalElements={result.totalElements}
            onPageChange={setPage}
            loading={loading}
          />
        </>
      )}
    </>
  )
}
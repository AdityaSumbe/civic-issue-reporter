import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { CirclePlus, RefreshCw } from 'lucide-react'

import PageHeader from '../../components/common/PageHeader'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import EmptyState from '../../components/common/EmptyState'
import IssueCard from '../../components/common/IssueCard'
import Pagination from '../../components/common/Pagination'

import { getMyIssues } from '../../api/issueApi'
import { getErrorMessage } from '../../utils/errorUtils'

export default function MyIssues() {
  const [page, setPage] = useState(0)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function loadIssues() {
      setLoading(true)
      setError(null)

      try {
        const data = await getMyIssues(
          page,
          9,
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
  }, [page, refreshKey])

  return (
    <>
      <PageHeader
        title="My Issues"
        description="Track the progress of your reported civic issues."
      >
        <button
          onClick={() => setRefreshKey((value) => value + 1)}
          disabled={loading}
          aria-label="Refresh issues"
          className="bg-white border border-slate-200
            rounded-lg p-3 cursor-pointer"
        >
          <RefreshCw size={18} />
        </button>

        <Link
          to="/citizen/report"
          className="flex items-center gap-2 bg-blue-600
            text-white rounded-lg px-4 py-3 text-sm font-medium"
        >
          <CirclePlus size={18} />
          Report Issue
        </Link>
      </PageHeader>

      {loading ? (
        <LoadingSpinner message="Loading your issues..." />
      ) : error ? (
        <div role="alert"
          className="bg-red-50 border border-red-200
            text-red-700 rounded-xl p-5">
          {error}
        </div>
      ) : !result?.content?.length ? (
        <div className="bg-white border border-slate-200 rounded-xl">

          <EmptyState
            title="No reported issues"
            description="Your reported civic issues will appear here."
          />

        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2
            2xl:grid-cols-3 gap-5">

            {result.content.map((issue) => (
              <IssueCard
                key={issue.id}
                issue={issue}
                basePath="/citizen/issues"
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
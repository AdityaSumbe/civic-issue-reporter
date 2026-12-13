import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'

import {
  ArrowLeft,
  ShieldCheck,
  RotateCcw,
  Sparkles,
  LoaderCircle,
} from 'lucide-react'

import toast from 'react-hot-toast'

import useAuth from '../../hooks/useAuth'

import PageHeader from './PageHeader'
import LoadingSpinner from './LoadingSpinner'
import StatusBadge from './StatusBadge'
import PriorityBadge from './PriorityBadge'
import ProtectedImage from './ProtectedImage'
import StatusTimeline from './StatusTimeline'
import IssueStatusForm from '../forms/IssueStatusForm'
import IssueAssignmentForm from '../forms/IssueAssignmentForm'

import LocationPicker from '../maps/LocationPicker'

import {
  getIssueById,
  getIssueHistory,
  verifyIssue,
  reopenIssue,
} from '../../api/issueApi'

import {
  formatDateTime,
  hasValidLocation,
} from '../../utils/formatters'

import { getErrorMessage } from '../../utils/errorUtils'

function DetailField({ label, value }) {
  return (
    <div>
      <p className="text-xs font-medium text-slate-500">
        {label}
      </p>

      <p className="text-sm font-medium text-slate-800
        mt-1 break-words">
        {value ?? '—'}
      </p>
    </div>
  )
}

export default function IssueDetails() {
  const { id } = useParams()
  const { user } = useAuth()

  const [issue, setIssue] = useState(null)
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const [processing, setProcessing] = useState(false)
  const [showReopen, setShowReopen] = useState(false)
  const [remarks, setRemarks] = useState('')

  const basePath = `/${user.role.toLowerCase()}/issues`

  useEffect(() => {
    const controller = new AbortController()

    async function loadDetails() {
      setLoading(true)
      setError(null)

      try {
        const [issueData, historyData] = await Promise.all([
          getIssueById(id, controller.signal),
          getIssueHistory(id, controller.signal),
        ])

        if (!controller.signal.aborted) {
          setIssue(issueData)
          setHistory(historyData)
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

    loadDetails()

    return () => controller.abort()
  }, [id, refreshKey])

  async function handleVerify() {
    if (processing) return

    const confirmed = window.confirm(
      'Are you satisfied with the issue resolution?'
    )

    if (!confirmed) return

    setProcessing(true)

    try {
      await verifyIssue(id)

      toast.success('Issue verified successfully')

      setShowReopen(false)
      setRefreshKey((value) => value + 1)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setProcessing(false)
    }
  }

  async function handleReopen(event) {
    event.preventDefault()

    if (processing) return

    if (!remarks.trim()) {
      toast.error('Please provide a reason for reopening')
      return
    }

    setProcessing(true)

    try {
      await reopenIssue(id, remarks.trim())

      toast.success('Issue reopened successfully')

      setShowReopen(false)
      setRemarks('')
      setRefreshKey((value) => value + 1)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setProcessing(false)
    }
  }

  if (loading) {
    return <LoadingSpinner message="Loading issue details..." />
  }

  if (error || !issue) {
    return (
      <div className="space-y-4">

        <Link to={basePath}
          className="text-blue-600 flex items-center gap-2">
          <ArrowLeft size={18} />
          Back to Issues
        </Link>

        <div role="alert"
          className="bg-red-50 text-red-700 p-5 rounded-xl">
          {error || 'Issue not found'}
        </div>

      </div>
    )
  }

  const isOwner =
    user.role === 'CITIZEN' &&
    user.userId === issue.reportedById

  const canVerify =
    isOwner && issue.status === 'RESOLVED'

  const canReopen =
    isOwner &&
    ['RESOLVED', 'VERIFIED'].includes(issue.status)

  const canUpdateStatus =
  user.role === 'ADMIN' ||
  (
    user.role === 'OFFICER' &&
    user.userId === issue.assignedToId
  )

  const hasLocation = hasValidLocation(
    issue.latitude,
    issue.longitude
  )

  return (
    <>
      <Link
        to={basePath}
        className="inline-flex items-center gap-2
          text-blue-600 text-sm font-medium mb-5"
      >
        <ArrowLeft size={18} />
        Back to Issues
      </Link>

      <PageHeader
        title={issue.title}
        description={issue.issueNumber || `Issue #${issue.id}`}
      >
        <StatusBadge status={issue.status} />
        <PriorityBadge priority={issue.priority} />
      </PageHeader>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        <div className="xl:col-span-2 space-y-6 min-w-0">

          <section className="bg-white border border-slate-200
            rounded-xl p-6 space-y-5">

            <h2 className="text-lg font-semibold">
              Issue Description
            </h2>

            <p className="text-slate-600 whitespace-pre-wrap
              break-words">
              {issue.description}
            </p>

            <div className="grid sm:grid-cols-2 gap-5
              border-t border-slate-100 pt-5">

              <DetailField
                label="Category"
                value={issue.categoryName || 'Not assigned'}
              />

              <DetailField
                label="Department"
                value={issue.departmentName || 'Not assigned'}
              />

              <DetailField
                label="Assigned Officer"
                value={issue.assignedToName || 'Not assigned'}
              />

              <DetailField
                label="Reported By"
                value={issue.reportedByName}
              />

              <DetailField
                label="Created At"
                value={formatDateTime(issue.createdAt)}
              />

              <DetailField
                label="Last Updated"
                value={formatDateTime(issue.updatedAt)}
              />

              <DetailField
                label="Resolution Deadline"
                value={formatDateTime(issue.dueAt)}
              />

              <DetailField
                label="Resolved At"
                value={formatDateTime(issue.resolvedAt)}
              />

            </div>

            {(issue.overdue || issue.escalated) && (
              <div className="flex flex-wrap gap-3">

                {issue.overdue && (
                  <span className="bg-red-100 text-red-700
                    px-3 py-1 rounded-full text-xs font-semibold">
                    Overdue
                  </span>
                )}

                {issue.escalated && (
                  <span className="bg-orange-100 text-orange-700
                    px-3 py-1 rounded-full text-xs font-semibold">
                    Escalated
                  </span>
                )}

              </div>
            )}

          </section>

          <section className="bg-white border border-slate-200
            rounded-xl p-6 space-y-4">

            <h2 className="text-lg font-semibold">
              Evidence Image
            </h2>

            <ProtectedImage imageUrl={issue.imageUrl} />

          </section>

          <section className="bg-white border border-slate-200
            rounded-xl p-6 space-y-4">

            {hasLocation ? (
              <LocationPicker
                position={{
                  latitude: issue.latitude,
                  longitude: issue.longitude,
                }}
                readOnly
              />
            ) : (
              <p className="text-slate-500">
                Location coordinates are unavailable.
              </p>
            )}

            <DetailField
              label="Address"
              value={issue.address || 'Not provided'}
            />

          </section>

          {issue.aiExplanation && (
            <section className="bg-blue-50 border border-blue-200
              rounded-xl p-6 space-y-3">

              <div className="flex items-center gap-2
                text-blue-800 font-semibold">
                <Sparkles size={20} />
                AI Classification Explanation
              </div>

              <p className="text-sm text-slate-700">
                {issue.aiExplanation}
              </p>

            </section>
          )}

        </div>

        <div className="space-y-6 min-w-0">

        {user.role === 'ADMIN' && (
            <IssueAssignmentForm
            key={`${issue.id}-${issue.departmentId}-${issue.assignedToId}-${issue.status}`}
            issue={issue}
            onUpdated={() =>
                setRefreshKey((value) => value + 1)
            }
            />
        )}

  {canUpdateStatus && (
            <IssueStatusForm
            key={`${issue.id}-${issue.status}`}
            issue={issue}
            onUpdated={() =>
                setRefreshKey((value) => value + 1)
            }
            />
        )}

        {(canVerify || canReopen) && (
            <section className="bg-white border border-slate-200
              rounded-xl p-5 space-y-4">

              <h2 className="font-semibold text-slate-900">
                Resolution Actions
              </h2>

              {canVerify && (
                <button
                  onClick={handleVerify}
                  disabled={processing}
                  className="w-full flex items-center
                    justify-center gap-2 bg-green-600
                    text-white rounded-lg py-3
                    disabled:opacity-50 cursor-pointer"
                >
                  <ShieldCheck size={19} />
                  Verify Resolution
                </button>
              )}

              {canReopen && (
                <button
                  onClick={() => setShowReopen(!showReopen)}
                  disabled={processing}
                  className="w-full flex items-center
                    justify-center gap-2 border border-orange-300
                    text-orange-700 rounded-lg py-3
                    cursor-pointer"
                >
                  <RotateCcw size={19} />
                  Reopen Issue
                </button>
              )}

              {showReopen && (
                <form
                  onSubmit={handleReopen}
                  className="space-y-3"
                >
                  <label
                    htmlFor="reopen-remarks"
                    className="text-sm font-medium text-slate-700"
                  >
                    Reason for reopening
                  </label>

                  <textarea
                    id="reopen-remarks"
                    value={remarks}
                    onChange={(event) => setRemarks(event.target.value)}
                    maxLength={1000}
                    rows={4}
                    required
                    disabled={processing}
                    placeholder="Explain why the issue is not resolved..."
                    className="w-full border border-slate-300
                      rounded-lg p-3 text-sm"
                  />

                  <button
                    type="submit"
                    disabled={processing}
                    className="w-full flex items-center
                      justify-center gap-2 bg-orange-600
                      text-white rounded-lg py-3
                      disabled:opacity-50 cursor-pointer"
                  >
                    {processing && (
                      <LoaderCircle size={18} className="animate-spin" />
                    )}

                    Confirm Reopening

                  </button>
                </form>
              )}

            </section>
          )}

          <StatusTimeline history={history} />

        </div>

      </div>
    </>
  )
}
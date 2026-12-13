import { useState } from 'react'
import { ClipboardCheck, LoaderCircle } from 'lucide-react'
import toast from 'react-hot-toast'

import { updateIssueStatus } from '../../api/issueApi'
import { getErrorMessage } from '../../utils/errorUtils'

import StatusBadge from '../common/StatusBadge'

const transitions = {
  OPEN: ['ASSIGNED', 'REJECTED'],
  ASSIGNED: ['IN_PROGRESS', 'REJECTED'],
  IN_PROGRESS: ['RESOLVED'],
  REOPENED: ['IN_PROGRESS'],
  RESOLVED: [],
  VERIFIED: [],
  REJECTED: [],
}

export default function IssueStatusForm({
  issue,
  onUpdated,
}) {
  const [status, setStatus] = useState('')
  const [remarks, setRemarks] = useState('')
  const [processing, setProcessing] = useState(false)

  const allowedStatuses =
    transitions[issue.status] || []

  async function handleSubmit(event) {
    event.preventDefault()

    if (processing) return

    if (!allowedStatuses.includes(status)) {
      toast.error('Select a valid next status')
      return
    }

    if (!remarks.trim()) {
      toast.error('Please enter remarks')
      return
    }

    if (status === 'REJECTED') {
      const confirmed = window.confirm(
        'Are you sure you want to reject this issue?'
      )

      if (!confirmed) return
    }

    setProcessing(true)

    try {
      await updateIssueStatus(
        issue.id,
        status,
        remarks.trim()
      )

      toast.success('Issue status updated successfully')

      setStatus('')
      setRemarks('')

      onUpdated()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setProcessing(false)
    }
  }

  return (
    <section className="bg-white border border-slate-200
      rounded-xl p-5 space-y-5">

      <div className="flex items-center gap-2">

        <ClipboardCheck
          size={22}
          className="text-blue-600"
        />

        <h2 className="font-semibold text-slate-900">
          Update Issue Status
        </h2>

      </div>

      <div className="flex items-center justify-between gap-3">

        <span className="text-sm text-slate-500">
          Current Status
        </span>

        <StatusBadge status={issue.status} />

      </div>

      {!allowedStatuses.length ? (
        <div className="bg-slate-50 rounded-lg
          p-4 text-sm text-slate-600">

          {issue.status === 'RESOLVED'
            ? 'Waiting for citizen verification or reopening.'
            : 'No further status updates are available.'}

        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-4"
        >
          <div>
            <label
              htmlFor="next-status"
              className="block text-sm font-medium
                text-slate-700 mb-2"
            >
              New Status *
            </label>

            <select
              id="next-status"
              value={status}
              onChange={(event) =>
                setStatus(event.target.value)
              }
              disabled={processing}
              required
              className="w-full border border-slate-300
                rounded-lg p-3 text-sm
                focus:border-blue-500 outline-none"
            >
              <option value="">Select next status</option>

              {allowedStatuses.map((value) => (
                <option key={value} value={value}>
                  {value.replaceAll('_', ' ')}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="status-remarks"
              className="block text-sm font-medium
                text-slate-700 mb-2"
            >
              Remarks *
            </label>

            <textarea
              id="status-remarks"
              value={remarks}
              onChange={(event) =>
                setRemarks(event.target.value)
              }
              maxLength={1000}
              rows={4}
              disabled={processing}
              required
              placeholder="Describe the work performed or reason for rejection..."
              className="w-full border border-slate-300
                rounded-lg p-3 text-sm
                focus:border-blue-500 outline-none"
            />

            <p className="text-xs text-slate-500 text-right">
              {remarks.length}/1000
            </p>
          </div>

          <button
            type="submit"
            disabled={processing || !status}
            className={`w-full flex items-center
              justify-center gap-2 text-white
              rounded-lg px-4 py-3 font-medium
              disabled:opacity-50 cursor-pointer
              ${status === 'REJECTED'
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-blue-600 hover:bg-blue-700'}`}
          >
            {processing ? (
              <LoaderCircle
                size={18}
                className="animate-spin"
              />
            ) : (
              <ClipboardCheck size={18} />
            )}

            {processing
              ? 'Updating Status...'
              : 'Update Status'}

          </button>
        </form>
      )}
    </section>
  )
}
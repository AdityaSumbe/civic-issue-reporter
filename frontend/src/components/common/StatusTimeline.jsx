import { History } from 'lucide-react'

import StatusBadge from './StatusBadge'
import EmptyState from './EmptyState'

import { formatDateTime } from '../../utils/formatters'

export default function StatusTimeline({ history = [] }) {
  const entries = [...history].sort((a, b) => {
    const difference =
      new Date(a.changedAt) - new Date(b.changedAt)

    return difference || a.id - b.id
  })

  return (
    <section className="bg-white border border-slate-200
      rounded-xl p-6">

      <div className="flex items-center gap-2 mb-6">

        <History size={22} className="text-blue-600" />

        <h2 className="text-lg font-semibold text-slate-900">
          Status History
        </h2>

      </div>

      {!entries.length ? (
        <EmptyState
          title="No status history"
          description="Future status changes will appear here."
        />
      ) : (
        <div className="border-l-2 border-blue-200 ml-2">

          {entries.map((entry) => (
            <div
              key={entry.id}
              className="relative pl-6 pb-7 last:pb-0"
            >
              <div className="absolute -left-2 top-1
                w-3.5 h-3.5 rounded-full bg-blue-600
                border-2 border-white"
              />

              <div className="flex flex-wrap items-center gap-2">

                {entry.oldStatus && (
                  <>
                    <StatusBadge status={entry.oldStatus} />
                    <span className="text-slate-400">→</span>
                  </>
                )}

                <StatusBadge status={entry.newStatus} />

              </div>

              <p className="text-sm text-slate-600 mt-3">
                {entry.remarks || 'Status updated'}
              </p>

              <p className="text-xs text-slate-500 mt-2">
                {entry.changedByName || 'System'}
                {' · '}
                {formatDateTime(entry.changedAt)}
              </p>

            </div>
          ))}

        </div>
      )}

    </section>
  )
}
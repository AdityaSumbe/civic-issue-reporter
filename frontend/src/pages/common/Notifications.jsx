import {
  Bell,
  Check,
  CheckCheck,
  RefreshCw,
} from 'lucide-react'

import useNotifications from '../../hooks/useNotifications'

import PageHeader from '../../components/common/PageHeader'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import EmptyState from '../../components/common/EmptyState'
import Pagination from '../../components/common/Pagination'

import { formatDateTime } from '../../utils/formatters'

export default function Notifications() {
  const {
    page,
    setPage,
    unreadOnly,
    changeFilter,
    result,
    loading,
    error,
    processing,
    refresh,
    markAsRead,
    markAllAsRead,
  } = useNotifications()

  const busy = loading || processing

  const buttonClass = `flex items-center justify-center
    gap-2 px-4 py-2 rounded-lg text-sm font-medium
    cursor-pointer disabled:opacity-50`

  return (
    <>
      <PageHeader
        title="Notifications"
        description="Stay updated with civic issue activities."
      >
        <button
          onClick={refresh}
          disabled={busy}
          className={`${buttonClass} bg-white border
            border-slate-200 hover:bg-slate-100`}
        >
          <RefreshCw
            size={17}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh
        </button>

        <button
          onClick={markAllAsRead}
          disabled={busy}
          className={`${buttonClass} bg-blue-600
            text-white hover:bg-blue-700`}
        >
          <CheckCheck size={18} />
          Mark all as read
        </button>
      </PageHeader>

      <div className="flex flex-wrap gap-3 mb-6">
        {[
          { label: 'All Notifications', value: false },
          { label: 'Unread', value: true },
        ].map((filter) => (
          <button
            key={filter.label}
            disabled={busy}
            onClick={() => changeFilter(filter.value)}
            className={`${buttonClass} ${
              unreadOnly === filter.value
                ? 'bg-blue-600 text-white'
                : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner message="Loading notifications..." />
      ) : error ? (
        <div
          role="alert"
          className="bg-red-50 border border-red-200
            rounded-xl p-5 text-red-700"
        >
          <p>{error}</p>

          <button
            onClick={refresh}
            className="mt-3 font-medium underline"
          >
            Try again
          </button>
        </div>
      ) : !result?.content?.length ? (
        <EmptyState
          title={
            unreadOnly
              ? 'No unread notifications'
              : 'No notifications'
          }
          description={
            unreadOnly
              ? 'You are all caught up.'
              : 'Your civic issue updates will appear here.'
          }
        />
      ) : (
        <>
          <div className="space-y-3">
            {result.content.map((notification) => (
              <article
                key={notification.id}
                className={`border rounded-xl p-5
                  shadow-sm ${
                    notification.read
                      ? 'bg-white border-slate-200'
                      : 'bg-blue-50 border-blue-200'
                  }`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`shrink-0 rounded-full p-3 ${
                      notification.read
                        ? 'bg-slate-100 text-slate-500'
                        : 'bg-blue-100 text-blue-600'
                    }`}
                  >
                    <Bell size={21} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap
                      items-center gap-2 mb-2">

                      <span className="text-sm font-semibold
                        text-slate-900">
                        Civic Issue Update
                      </span>

                      {!notification.read && (
                        <span className="bg-blue-600
                          text-white text-xs px-2 py-1
                          rounded-full">
                          New
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-slate-700
                      wrap-break-word">
                      {notification.message}
                    </p>

                    <p className="text-xs text-slate-500 mt-3">
                      {formatDateTime(notification.createdAt)}
                    </p>

                    {!notification.read && (
                      <button
                        disabled={busy}
                        onClick={() =>
                          markAsRead(notification.id)
                        }
                        className="flex items-center gap-1
                          mt-3 text-sm font-medium
                          text-blue-600 hover:text-blue-800
                          cursor-pointer disabled:opacity-50"
                      >
                        <Check size={16} />
                        Mark as read
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>

          <Pagination
            page={page}
            totalPages={result.totalPages}
            totalElements={result.totalElements}
            onPageChange={setPage}
            loading={busy}
          />
        </>
      )}
    </>
  )
}
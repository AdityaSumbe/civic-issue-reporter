import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  notifyUnreadCountChanged,
} from '../api/notificationApi'

import { getErrorMessage } from '../utils/errorUtils'

export default function useNotifications() {
  const [page, setPage] = useState(0)
  const [unreadOnly, setUnreadOnly] = useState(false)

  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [processing, setProcessing] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function loadNotifications() {
      setLoading(true)
      setError(null)

      try {
        const response = await getNotifications(
          page,
          10,
          unreadOnly,
          controller.signal
        )

        if (!controller.signal.aborted) {
          if (
            page > 0 &&
            page >= response.totalPages
          ) {
            setPage(
              Math.max(0, response.totalPages - 1)
            )
            return
          }

          setResult(response)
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

    loadNotifications()

    return () => controller.abort()
  }, [page, unreadOnly, refreshKey])

  function refresh() {
    setRefreshKey((previous) => previous + 1)
    notifyUnreadCountChanged()
  }

  function changeFilter(value) {
    setPage(0)
    setUnreadOnly(value)
  }

  async function markAsRead(id) {
    setProcessing(true)

    try {
      await markNotificationAsRead(id)

      toast.success('Notification marked as read')

      refresh()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setProcessing(false)
    }
  }

  async function markAllAsRead() {
    setProcessing(true)

    try {
      const count =
        await markAllNotificationsAsRead()

      toast.success(
        count > 0
          ? `${count} notifications marked as read`
          : 'No unread notifications'
      )

      setPage(0)
      refresh()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setProcessing(false)
    }
  }

  return {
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
  }
}
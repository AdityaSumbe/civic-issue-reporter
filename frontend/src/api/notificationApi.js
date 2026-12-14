import api from './axios'

export async function getNotifications(
  page = 0,
  size = 10,
  unreadOnly = false,
  signal
) {
  const response = await api.get(
    unreadOnly ? '/notifications/unread' : '/notifications',
    {
      params: { page, size },
      signal,
    }
  )

  return response.data
}

export async function getUnreadCount(signal) {
  const response = await api.get(
    '/notifications/unread/count',
    { signal }
  )

  return response.data.unreadCount
}

export async function markNotificationAsRead(id) {
  const response = await api.patch(
    `/notifications/${id}/read`
  )

  return response.data
}

export async function markAllNotificationsAsRead() {
  const response = await api.patch(
    '/notifications/read-all'
  )

  return response.data.updatedCount
}

export function notifyUnreadCountChanged() {
  window.dispatchEvent(
    new Event('notifications:changed')
  )
}
import { useEffect, useState } from 'react'
import useAuth from './useAuth'
import { getUnreadCount } from '../api/notificationApi'

export default function useUnreadCount() {
  const { user, token } = useAuth()
  const userId = user?.userId

  const [result, setResult] = useState(null)

  useEffect(() => {
    if (userId == null || !token) return

    let controller

    async function refreshCount() {
      controller?.abort()

      const request = new AbortController()
      controller = request

      try {
        const count = await getUnreadCount(
          request.signal
        )

        if (!request.signal.aborted) {
          setResult({ userId, token, count })
        }
      } catch {
        // Keep the previous count on temporary failure.
      }
    }

    refreshCount()

    const interval = window.setInterval(
      refreshCount,
      30000
    )

    window.addEventListener(
      'notifications:changed',
      refreshCount
    )

    window.addEventListener(
      'focus',
      refreshCount
    )

    return () => {
      controller?.abort()

      window.clearInterval(interval)

      window.removeEventListener(
        'notifications:changed',
        refreshCount
      )

      window.removeEventListener(
        'focus',
        refreshCount
      )
    }
  }, [userId, token])

  return result?.userId === userId &&
    result?.token === token
    ? result.count
    : null
}
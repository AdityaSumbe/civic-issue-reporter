import { useState, useEffect } from 'react'
import { getDashboard } from '../api/dashboardApi'
import { getErrorMessage } from '../utils/errorUtils'

export default function useDashboard(role) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function loadDashboard() {
      setLoading(true)
      setError(null)

      try {
        const response = await getDashboard(
          role,
          controller.signal
        )

        if (!controller.signal.aborted) {
          setData(response)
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

    loadDashboard()

    return () => controller.abort()
  }, [role, refreshKey])

  function refresh() {
    setRefreshKey((previous) => previous + 1)
  }

  return {
    data,
    loading,
    error,
    refresh,
  }
}
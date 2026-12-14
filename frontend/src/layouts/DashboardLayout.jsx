import { useState, useEffect, Suspense } from 'react'
import { Outlet, useLocation } from 'react-router-dom'

import Sidebar from '../components/common/Sidebar'
import Navbar from '../components/common/Navbar'
import LoadingSpinner from '../components/common/LoadingSpinner'
import ErrorBoundary from '../components/common/ErrorBoundary'

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const location = useLocation()

  useEffect(() => {
    if (!sidebarOpen) return

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setSidebarOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [sidebarOpen])

  return (
    <div className="min-h-screen bg-slate-50">

      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="lg:ml-64 min-h-screen min-w-0">

        <Navbar
          sidebarOpen={sidebarOpen}
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="p-4 sm:p-6 lg:p-8
          max-w-400 mx-auto min-w-0">

          <ErrorBoundary key={location.pathname}>

            <Suspense
              fallback={
                <LoadingSpinner message="Loading page..." />
              }
            >
              <Outlet />
            </Suspense>

          </ErrorBoundary>

        </main>

      </div>

    </div>
  )
}
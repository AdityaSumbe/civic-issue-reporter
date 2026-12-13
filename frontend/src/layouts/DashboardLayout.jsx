import { useState } from 'react'
import { Outlet } from 'react-router-dom'

import Sidebar from '../components/common/Sidebar'
import Navbar from '../components/common/Navbar'

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-slate-50">

      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="lg:ml-64 min-h-screen">

        <Navbar
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="p-4 sm:p-6 lg:p-8 max-w-400 mx-auto">
          <Outlet />
        </main>

      </div>

    </div>
  )
}
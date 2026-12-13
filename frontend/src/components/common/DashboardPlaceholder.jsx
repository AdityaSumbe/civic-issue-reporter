import { ShieldCheck, LogOut } from 'lucide-react'
import toast from 'react-hot-toast'
import useAuth from '../../hooks/useAuth'

export default function DashboardPlaceholder({ title }) {
  const { user, logout } = useAuth()

  function handleLogout() {
    logout()
    toast.success('Logged out successfully')
  }

  return (
    <div className="min-h-screen bg-slate-100">

      <header className="bg-white border-b border-slate-200
        px-6 py-4 flex items-center justify-between gap-4">

        <h1 className="font-bold text-slate-900 text-xl">
          Civic Issue Reporter
        </h1>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2
            text-red-600 font-medium cursor-pointer"
        >
          <LogOut size={20} />
          Logout
        </button>

      </header>

      <main className="max-w-5xl mx-auto p-6">

        <div className="bg-white rounded-xl shadow-sm p-8">

          <ShieldCheck
            size={42}
            className="text-green-600 mb-4"
          />

          <h2 className="text-3xl font-bold text-slate-900">
            {title}
          </h2>

          <p className="text-slate-600 mt-3">
            Welcome, {user.name}
          </p>

          <div className="mt-6 space-y-2 text-slate-700">
            <p>User ID: {user.userId}</p>
            <p>Email: {user.email}</p>
            <p>Role: {user.role}</p>
          </div>

          <p className="text-green-600 font-medium mt-6">
            Authentication successful
          </p>

        </div>

      </main>

    </div>
  )
}
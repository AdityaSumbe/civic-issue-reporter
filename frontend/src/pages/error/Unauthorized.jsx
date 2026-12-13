import { Link } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'

import useAuth from '../../hooks/useAuth'
import { getDashboardPath } from '../../utils/roles'

export default function Unauthorized() {
  const { user } = useAuth()

  return (
    <div className="min-h-screen bg-slate-100
      flex items-center justify-center p-6">

      <div className="text-center">

        <ShieldAlert
          size={64}
          className="mx-auto text-red-500 mb-6"
        />

        <h1 className="text-5xl font-bold text-slate-900">
          403
        </h1>

        <h2 className="text-2xl font-semibold mt-3">
          Access denied
        </h2>

        <p className="text-slate-500 mt-3 mb-8">
          You do not have permission to access this page.
        </p>

        <Link
          to={user ? getDashboardPath(user.role) : '/login'}
          className="bg-blue-600 text-white rounded-lg px-6 py-3"
        >
          {user ? 'Back to dashboard' : 'Back to login'}
        </Link>

      </div>

    </div>
  )
}
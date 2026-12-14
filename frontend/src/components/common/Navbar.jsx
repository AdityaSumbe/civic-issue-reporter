import { Menu, Bell } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'

import useAuth from '../../hooks/useAuth'
import { navigation } from '../../utils/navigation'

import useUnreadCount from '../../hooks/useUnreadCount'

export default function Navbar({ onMenuClick }) {
  const { user } = useAuth()
  const location = useLocation()
  const unreadCount = useUnreadCount()

  const currentPage = navigation[user.role]?.find(
    (item) => item.path === location.pathname
  )

  return (
    <header className="sticky top-0 z-30 bg-white
      border-b border-slate-200 px-4 sm:px-6 py-4">

      <div className="flex items-center justify-between gap-4">

        <div className="flex items-center gap-3">

          <button
            onClick={onMenuClick}
            aria-label="Open navigation"
            className="lg:hidden text-slate-600"
          >
            <Menu size={25} />
          </button>

          <h2 className="font-semibold text-lg text-slate-900">
            {currentPage?.label || 'Civic Reporter'}
          </h2>

        </div>

        <div className="flex items-center gap-4">

          <Link
            to={`/${user.role.toLowerCase()}/notifications`}
            aria-label={
              unreadCount > 0
                ? `Notifications, ${unreadCount} unread`
                : 'Notifications'
            }
            className="relative p-2 rounded-lg
              text-slate-600 hover:bg-slate-100"
          >
            <Bell size={22} />

            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1
                min-w-5 h-5 px-1 rounded-full bg-red-500
                text-white text-[10px] font-semibold
                flex items-center justify-center">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </Link>

          <div className="h-8 w-px bg-slate-200" />

          <div className="flex items-center gap-3">

            <div className="w-10 h-10 rounded-full
              bg-blue-100 text-blue-700 flex items-center
              justify-center font-bold">
              {user.name?.charAt(0).toUpperCase() || 'U'}
            </div>

            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-slate-800">
                {user.name}
              </p>

              <p className="text-xs text-slate-500">
                {user.role}
              </p>
            </div>

          </div>
        </div>

      </div>
    </header>
  )
}
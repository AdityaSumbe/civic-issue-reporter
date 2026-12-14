import { Menu, Bell } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'

import useAuth from '../../hooks/useAuth'
import useUnreadCount from '../../hooks/useUnreadCount'

import { navigation } from '../../utils/navigation'

export default function Navbar({
  onMenuClick,
  sidebarOpen = false,
}) {
  const { user } = useAuth()

  const location = useLocation()
  const unreadCount = useUnreadCount()

  const currentPage = navigation[user.role]?.find(
    (item) =>
      location.pathname === item.path ||
      location.pathname.startsWith(`${item.path}/`)
  )

  const isIssueDetails = /^\/(citizen|officer|admin)\/issues\/[^/]+\/?$/
    .test(location.pathname)

  const pageTitle = isIssueDetails
    ? 'Issue Details'
    : currentPage?.label || 'Civic Reporter'

  return (
    <header className="sticky top-0 z-30 bg-white
      border-b border-slate-200 px-3 sm:px-6 py-4">

      <div className="flex items-center
        justify-between gap-3">

        <div className="flex items-center
          gap-3 min-w-0">

          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Open navigation"
            aria-expanded={sidebarOpen}
            aria-controls="workspace-sidebar"
            className="lg:hidden text-slate-600
              shrink-0 cursor-pointer"
          >
            <Menu size={25} />
          </button>

          <h2 className="font-semibold text-base
            sm:text-lg text-slate-900 truncate">
            {pageTitle}
          </h2>

        </div>

        <div className="flex items-center
          gap-2 sm:gap-4 shrink-0">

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
                min-w-5 h-5 px-1 rounded-full
                bg-red-500 text-white text-[10px]
                font-semibold flex items-center
                justify-center">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}

          </Link>

          <div className="hidden sm:block
            h-8 w-px bg-slate-200" />

          <div className="flex items-center gap-3">

            <div className="w-9 h-9 sm:w-10 sm:h-10
              shrink-0 rounded-full bg-blue-100
              text-blue-700 flex items-center
              justify-center font-bold">
              {user.name?.charAt(0).toUpperCase() || 'U'}
            </div>

            <div className="hidden sm:block max-w-40">

              <p
                title={user.name}
                className="text-sm font-semibold
                  text-slate-800 truncate"
              >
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
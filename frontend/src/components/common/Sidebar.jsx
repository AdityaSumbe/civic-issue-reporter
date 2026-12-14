import { NavLink } from 'react-router-dom'
import { MapPin, LogOut, X } from 'lucide-react'
import toast from 'react-hot-toast'

import useAuth from '../../hooks/useAuth'
import { navigation } from '../../utils/navigation'

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth()

  const items = navigation[user.role] || []

  function handleLogout() {
    logout()
    toast.success('Logged out successfully')
  }

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      <aside
        id="workspace-sidebar"
        aria-label="Workspace sidebar"
        className={`fixed inset-y-0 left-0 z-50
          w-64 max-w-[85vw]
          bg-slate-900 text-white flex flex-col
          transition-transform duration-300
          motion-reduce:transition-none
          lg:visible lg:translate-x-0
          ${open
            ? 'visible translate-x-0'
            : 'invisible -translate-x-full'
          }`}
      >
        <div className="flex items-center gap-3 px-6 py-6
          border-b border-slate-800">

          <MapPin size={30} className="text-blue-400" />

          <div className="flex-1">
            <h1 className="font-bold text-lg">
              Civic Reporter
            </h1>

            <p className="text-xs text-slate-400">
              Civic Issue Management
            </p>
          </div>

          <button
            onClick={onClose}
            aria-label="Close sidebar"
            className="lg:hidden"
          >
            <X size={22} />
          </button>
        </div>

        <div className="px-5 pt-6 pb-3">
          <p className="text-xs font-semibold
            tracking-wider text-slate-400">
            {user.role} WORKSPACE
          </p>
        </div>

        <nav
          aria-label="Main navigation"
          className="flex-1 min-h-0 overflow-y-auto px-3 space-y-1"
        >
          {items.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3
                 rounded-lg text-sm font-medium
                 transition-colors
                 ${isActive
                   ? 'bg-blue-600 text-white'
                   : 'text-slate-300 hover:bg-slate-800'
                 }`
              }
            >
              <Icon size={20} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full
              rounded-lg px-4 py-3 text-red-300
              hover:bg-slate-800 cursor-pointer"
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </aside>
    </>
  )
}
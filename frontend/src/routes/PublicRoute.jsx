import { Navigate, Outlet } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import { getDashboardPath } from '../utils/roles'

export default function PublicRoute() {
  const { user, isAuthenticated } = useAuth()

  if (isAuthenticated) {
    return (
      <Navigate
        to={getDashboardPath(user.role)}
        replace
      />
    )
  }

  return <Outlet />
}
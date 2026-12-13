import {
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'

import Login from './pages/auth/Login'
import Register from './pages/auth/Register'

import ProtectedRoute from './routes/ProtectedRoute'
import PublicRoute from './routes/PublicRoute'

import DashboardPlaceholder
  from './components/common/DashboardPlaceholder'

import Unauthorized from './pages/error/Unauthorized'
import NotFound from './pages/error/NotFound'

import { ROLES } from './utils/roles'

function App() {
  return (
    <Routes>

      <Route
        path="/"
        element={<Navigate to="/login" replace />}
      />

      {/* Public authentication routes */}

      <Route element={<PublicRoute />}>

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

      </Route>

      {/* Citizen routes */}

      <Route
        element={
          <ProtectedRoute allowedRoles={[ROLES.CITIZEN]} />
        }
      >

        <Route
          path="/citizen/dashboard"
          element={
            <DashboardPlaceholder title="Citizen Dashboard" />
          }
        />

      </Route>

      {/* Officer routes */}

      <Route
        element={
          <ProtectedRoute allowedRoles={[ROLES.OFFICER]} />
        }
      >

        <Route
          path="/officer/dashboard"
          element={
            <DashboardPlaceholder title="Officer Dashboard" />
          }
        />

      </Route>

      {/* Admin routes */}

      <Route
        element={
          <ProtectedRoute allowedRoles={[ROLES.ADMIN]} />
        }
      >

        <Route
          path="/admin/dashboard"
          element={
            <DashboardPlaceholder title="Admin Dashboard" />
          }
        />

      </Route>

      {/* Error pages */}

      <Route
        path="/unauthorized"
        element={<Unauthorized />}
      />

      <Route path="*" element={<NotFound />} />

    </Routes>
  )
}

export default App
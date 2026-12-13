import {
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'

import Login from './pages/auth/Login'
import Register from './pages/auth/Register'

import ProtectedRoute from './routes/ProtectedRoute'
import PublicRoute from './routes/PublicRoute'

import DashboardLayout from './layouts/DashboardLayout'

import CitizenDashboard
  from './pages/citizen/CitizenDashboard'

import OfficerDashboard
  from './pages/officer/OfficerDashboard'

import AdminDashboard
  from './pages/admin/AdminDashboard'

import ComingSoon from './components/common/ComingSoon'

import Unauthorized from './pages/error/Unauthorized'
import NotFound from './pages/error/NotFound'

import ReportIssue from './pages/citizen/ReportIssue'
import MyIssues from './pages/citizen/MyIssues'
import IssueDetails from './components/common/IssueDetails'

import OfficerIssues from './pages/officer/OfficerIssues'

import { ROLES } from './utils/roles'


function App() {
  return (
    <Routes>

      <Route
        path="/"
        element={<Navigate to="/login" replace />}
      />

      {/* Public routes */}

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
        <Route path="/citizen" element={<DashboardLayout />}>

          <Route
            index
            element={<Navigate to="dashboard" replace />}
          />

          <Route
            path="dashboard"
            element={<CitizenDashboard />}
          />

          <Route
            path="report"
            element={<ReportIssue />}
          />

          <Route
            path="issues"
            element={<MyIssues />}
          />

          <Route
            path="issues/:id"
            element={<IssueDetails />}
          />

          <Route
            path="notifications"
            element={<ComingSoon title="Notifications" />}
          />

        </Route>
      </Route>

      {/* Officer routes */}

      <Route
        element={
          <ProtectedRoute allowedRoles={[ROLES.OFFICER]} />
        }
      >
        <Route path="/officer" element={<DashboardLayout />}>

          <Route
            index
            element={<Navigate to="dashboard" replace />}
          />

          <Route
            path="dashboard"
            element={<OfficerDashboard />}
          />

          <Route
            path="issues"
            element={<OfficerIssues />}
          />

          <Route
            path="issues/:id"
            element={<IssueDetails />}
          />

          <Route
            path="overdue"
            element={<OfficerIssues overdueOnly />}
          />

          <Route
            path="notifications"
            element={<ComingSoon title="Notifications" />}
          />

        </Route>
      </Route>

      {/* Admin routes */}

      <Route
        element={
          <ProtectedRoute allowedRoles={[ROLES.ADMIN]} />
        }
      >
        <Route path="/admin" element={<DashboardLayout />}>

          <Route
            index
            element={<Navigate to="dashboard" replace />}
          />

          <Route
            path="dashboard"
            element={<AdminDashboard />}
          />

          <Route
            path="issues"
            element={<ComingSoon title="All Issues" />}
          />

          <Route
            path="officers"
            element={<ComingSoon title="Officers" />}
          />

          <Route
            path="departments"
            element={<ComingSoon title="Departments" />}
          />

          <Route
            path="categories"
            element={<ComingSoon title="Categories" />}
          />

          <Route
            path="analytics"
            element={<ComingSoon title="Analytics" />}
          />

          <Route
            path="notifications"
            element={<ComingSoon title="Notifications" />}
          />

        </Route>
      </Route>

      {/* Error routes */}

      <Route
        path="/unauthorized"
        element={<Unauthorized />}
      />

      <Route path="*" element={<NotFound />} />

    </Routes>
  )
}

export default App
import { lazy, Suspense } from 'react'

import {
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'

import ProtectedRoute from './routes/ProtectedRoute'
import PublicRoute from './routes/PublicRoute'
import DashboardLayout from './layouts/DashboardLayout'

import LoadingSpinner from './components/common/LoadingSpinner'

import ErrorBoundary from './components/common/ErrorBoundary'

import { ROLES } from './utils/roles'

// Authentication pages
const Login = lazy(() => import('./pages/auth/Login'))
const Register = lazy(() => import('./pages/auth/Register'))

// Citizen pages
const CitizenDashboard = lazy(
  () => import('./pages/citizen/CitizenDashboard')
)

const ReportIssue = lazy(
  () => import('./pages/citizen/ReportIssue')
)

const MyIssues = lazy(
  () => import('./pages/citizen/MyIssues')
)

// Officer pages
const OfficerDashboard = lazy(
  () => import('./pages/officer/OfficerDashboard')
)

const OfficerIssues = lazy(
  () => import('./pages/officer/OfficerIssues')
)

// Admin pages
const AdminDashboard = lazy(
  () => import('./pages/admin/AdminDashboard')
)

const AdminIssues = lazy(
  () => import('./pages/admin/AdminIssues')
)

const OfficerManagement = lazy(
  () => import('./pages/admin/OfficerManagement')
)

const DepartmentManagement = lazy(
  () => import('./pages/admin/DepartmentManagement')
)

const CategoryManagement = lazy(
  () => import('./pages/admin/CategoryManagement')
)

const Analytics = lazy(
  () => import('./pages/admin/Analytics')
)

// Shared pages
const IssueDetails = lazy(
  () => import('./components/common/IssueDetails')
)

const Notifications = lazy(
  () => import('./pages/common/Notifications')
)

// Error pages
const Unauthorized = lazy(
  () => import('./pages/error/Unauthorized')
)

const NotFound = lazy(
  () => import('./pages/error/NotFound')
)

function App() {
  return (
    <ErrorBoundary>
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center">
            <LoadingSpinner message="Loading application..." />
          </div>
        }
      >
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

            <Route path="dashboard" element={<CitizenDashboard />} />
            <Route path="report" element={<ReportIssue />} />
            <Route path="issues" element={<MyIssues />} />
            <Route path="issues/:id" element={<IssueDetails />} />
            <Route path="notifications" element={<Notifications />} />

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

            <Route path="dashboard" element={<OfficerDashboard />} />
            <Route path="issues" element={<OfficerIssues />} />
            <Route path="issues/:id" element={<IssueDetails />} />
            <Route path="overdue" element={<OfficerIssues overdueOnly />} />
            <Route path="notifications" element={<Notifications />} />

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

            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="issues" element={<AdminIssues />} />
            <Route path="issues/:id" element={<IssueDetails />} />
            <Route path="overdue" element={<AdminIssues overdueOnly />} />
            <Route path="officers" element={<OfficerManagement />} />
            <Route path="departments" element={<DepartmentManagement />} />
            <Route path="categories" element={<CategoryManagement />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="notifications" element={<Notifications />} />

          </Route>
        </Route>

        {/* Error routes */}

        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route path="*" element={<NotFound />} />

              </Routes>
      </Suspense>
    </ErrorBoundary>
  )
}

export default App
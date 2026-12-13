import {
  ClipboardList,
  Activity,
  CircleCheck,
  ShieldCheck,
  CircleX,
  AlarmClock,
  AlertTriangle,
  Users,
  UserCheck,
  Shield,
  Building2,
  Bell,
  TrendingUp,
  Timer,
} from 'lucide-react'

import { Link } from 'react-router-dom'
import { ArrowRight, Tags } from 'lucide-react'

import DashboardContent
  from '../../components/common/DashboardContent'

import DistributionChart
  from '../../components/charts/DistributionChart'

const cards = [
  {
    title: 'Total Issues',
    field: 'totalIssues',
    icon: ClipboardList,
    color: 'blue',
  },
  {
    title: 'Active Issues',
    field: 'activeIssues',
    icon: Activity,
    color: 'amber',
  },
  {
    title: 'Resolved Issues',
    field: 'resolvedIssues',
    icon: CircleCheck,
    color: 'green',
    description: 'Includes verified issues',
  },
  {
    title: 'Overdue Issues',
    field: 'overdueIssues',
    icon: AlarmClock,
    color: 'red',
  },
  {
    title: 'Escalated Issues',
    field: 'escalatedIssues',
    icon: AlertTriangle,
    color: 'red',
  },
  {
    title: 'Verified Issues',
    field: 'verifiedIssues',
    icon: ShieldCheck,
    color: 'green',
  },
  {
    title: 'Rejected Issues',
    field: 'rejectedIssues',
    icon: CircleX,
    color: 'red',
  },
  {
    title: 'Resolution Rate',
    field: 'resolutionRate',
    icon: TrendingUp,
    color: 'green',
    format: (value) => `${value.toFixed(2)}%`,
  },
  {
    title: 'Total Citizens',
    field: 'totalCitizens',
    icon: Users,
    color: 'blue',
  },
  {
    title: 'Total Officers',
    field: 'totalOfficers',
    icon: UserCheck,
    color: 'purple',
  },
  {
    title: 'Total Administrators',
    field: 'totalAdmins',
    icon: Shield,
    color: 'slate',
  },
  {
    title: 'Total Departments',
    field: 'totalDepartments',
    icon: Building2,
    color: 'blue',
    description: 'Includes inactive departments',
  },
  {
    title: 'Average Resolution Time',
    field: 'averageResolutionHours',
    icon: Timer,
    color: 'green',
    format: (value) =>
      value == null ? 'N/A' : `${value.toFixed(2)} hrs`,
  },
  {
    title: 'Unread Notifications',
    field: 'unreadNotifications',
    icon: Bell,
    color: 'purple',
  },
]

export default function AdminDashboard() {
  const actions = [
    {
      title: 'Manage Issues',
      description: 'Review and assign civic issues',
      path: '/admin/issues',
      icon: ClipboardList,
    },
    {
      title: 'Manage Officers',
      description: 'Create officers and category mappings',
      path: '/admin/officers',
      icon: Users,
    },
    {
      title: 'Manage Departments',
      description: 'Configure civic departments',
      path: '/admin/departments',
      icon: Building2,
    },
    {
      title: 'Manage Categories',
      description: 'Configure issue classification categories',
      path: '/admin/categories',
      icon: Tags,
    },
  ]

  return (
    <>
      <div className="bg-linear-to-r from-slate-900
        to-blue-800 rounded-xl p-6 text-white mb-6">

        <h2 className="text-2xl font-bold">
          Administration Workspace
        </h2>

        <p className="text-slate-300 mt-2">
          Manage civic services, monitor issues and
          coordinate responsible authorities.
        </p>

        <Link
          to="/admin/issues"
          className="inline-flex items-center gap-2
            bg-white text-blue-800 rounded-lg
            px-5 py-3 font-medium mt-5"
        >
          <ClipboardList size={19} />
          Manage Civic Issues
        </Link>
      </div>

      <DashboardContent
        role="ADMIN"
        description="Monitor civic issues, users and system-wide performance."
        cards={cards}
        totalField="totalIssues"
      >
        {(data) => (
          <>
            <DistributionChart
              title="Issue Priority Distribution"
              distribution={data.priorityDistribution}
            />

            <section>
              <h2 className="text-lg font-semibold
                text-slate-900 mb-4">
                Quick Management Actions
              </h2>

              <div className="grid sm:grid-cols-2 gap-4">

                {actions.map((action) => {
                  const Icon = action.icon

                  return (
                    <Link
                      key={action.path}
                      to={action.path}
                      className="bg-white border border-slate-200
                        rounded-xl p-5 flex items-center
                        gap-4 hover:shadow-md transition-shadow"
                    >
                      <div className="bg-blue-100
                        text-blue-600 rounded-xl p-3">
                        <Icon size={23} />
                      </div>

                      <div className="flex-1">
                        <h3 className="font-semibold
                          text-slate-900">
                          {action.title}
                        </h3>

                        <p className="text-xs
                          text-slate-500 mt-1">
                          {action.description}
                        </p>
                      </div>

                      <ArrowRight
                        size={20}
                        className="text-blue-600 shrink-0"
                      />
                    </Link>
                  )
                })}
              </div>
            </section>
          </>
        )}
      </DashboardContent>
    </>
  )
}
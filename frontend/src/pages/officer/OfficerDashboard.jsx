import {
  ClipboardList,
  Activity,
  Clock,
  CircleCheck,
  Bell,
  ListTodo,
  ShieldCheck,
  CircleX,
  TrendingUp,
  AlarmClock,
} from 'lucide-react'

import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

import DashboardContent
  from '../../components/common/DashboardContent'

const cards = [
  {
    title: 'Total Assigned Issues',
    field: 'totalAssignedIssues',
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
    description: 'Active issues past their deadline',
  },
  {
    title: 'Pending Issues',
    field: 'pendingIssues',
    icon: ListTodo,
    color: 'amber',
  },
  {
    title: 'In Progress',
    field: 'inProgressIssues',
    icon: Clock,
    color: 'blue',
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
    title: 'Unread Notifications',
    field: 'unreadNotifications',
    icon: Bell,
    color: 'purple',
  },
]

export default function OfficerDashboard() {
  return (
    <>
      <div className="bg-linear-to-r from-slate-900
        to-blue-800 rounded-xl p-6 text-white mb-6">

        <h2 className="text-2xl font-bold">
          Officer Workspace
        </h2>

        <p className="text-slate-300 mt-2">
          Resolve assigned civic issues and improve
          community services.
        </p>

        <div className="flex flex-wrap gap-3 mt-5">

          <Link
            to="/officer/issues"
            className="flex items-center gap-2
              bg-white text-blue-800 rounded-lg
              px-5 py-3 font-medium"
          >
            <ClipboardList size={19} />
            Assigned Issues
          </Link>

          <Link
            to="/officer/overdue"
            className="flex items-center gap-2
              bg-red-600 text-white rounded-lg
              px-5 py-3 font-medium"
          >
            <AlarmClock size={19} />
            Overdue Issues
          </Link>

        </div>

      </div>

      <DashboardContent
        role="OFFICER"
        description="Manage assigned issues and monitor resolution performance."
        cards={cards}
        totalField="totalAssignedIssues"
      >
        {(data) => (
          <div className="grid sm:grid-cols-2 gap-4">

            <Link
              to="/officer/issues"
              className="bg-white border border-slate-200
                rounded-xl p-5 flex items-center
                justify-between gap-3"
            >
              <div>
                <p className="text-sm text-slate-500">
                  Pending Issues
                </p>

                <p className="text-2xl font-bold
                  text-blue-600 mt-2">
                  {data.pendingIssues}
                </p>
              </div>

              <ArrowRight className="text-blue-600" />
            </Link>

            <Link
              to="/officer/overdue"
              className="bg-white border border-slate-200
                rounded-xl p-5 flex items-center
                justify-between gap-3"
            >
              <div>
                <p className="text-sm text-slate-500">
                  Overdue Issues
                </p>

                <p className="text-2xl font-bold
                  text-red-600 mt-2">
                  {data.overdueIssues}
                </p>
              </div>

              <ArrowRight className="text-red-600" />
            </Link>

          </div>
        )}
      </DashboardContent>
    </>
  )
}
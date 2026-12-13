import {
  ClipboardList,
  Activity,
  CircleCheck,
  Bell,
  FolderOpen,
  UserCheck,
  Clock,
  RotateCcw,
  ShieldCheck,
  CircleX,
} from 'lucide-react'

import DashboardContent
  from '../../components/common/DashboardContent'

import { Link } from 'react-router-dom'
import { CirclePlus, ArrowRight } from 'lucide-react'

const cards = [
  {
    title: 'Total Reported Issues',
    field: 'totalReportedIssues',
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
    title: 'Unread Notifications',
    field: 'unreadNotifications',
    icon: Bell,
    color: 'purple',
  },
  {
    title: 'Open Issues',
    field: 'openIssues',
    icon: FolderOpen,
    color: 'blue',
  },
  {
    title: 'Assigned Issues',
    field: 'assignedIssues',
    icon: UserCheck,
    color: 'purple',
  },
  {
    title: 'In Progress',
    field: 'inProgressIssues',
    icon: Clock,
    color: 'amber',
  },
  {
    title: 'Reopened Issues',
    field: 'reopenedIssues',
    icon: RotateCcw,
    color: 'amber',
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
]

export default function CitizenDashboard() {
  return (
    <>
      <div className="bg-linear-to-r from-blue-700
        to-blue-500 text-white rounded-xl p-6 mb-6
        flex flex-col sm:flex-row sm:items-center
        justify-between gap-5">

        <div>
          <h2 className="text-2xl font-bold">
            Make your community better
          </h2>

          <p className="text-blue-100 mt-2">
            Report civic problems and track their resolution.
          </p>
        </div>

        <Link
          to="/citizen/report"
          className="inline-flex items-center justify-center
            gap-2 bg-white text-blue-700 rounded-lg
            px-5 py-3 font-semibold shrink-0"
        >
          <CirclePlus size={20} />
          Report Issue
        </Link>

      </div>

      <DashboardContent
        role="CITIZEN"
        description="Track and manage your reported civic issues."
        cards={cards}
        totalField="totalReportedIssues"
      >
        {() => (
          <Link
            to="/citizen/issues"
            className="flex items-center justify-between
              bg-white border border-slate-200 rounded-xl
              p-5 text-blue-600 font-semibold"
          >
            View All My Issues
            <ArrowRight size={20} />
          </Link>
        )}
      </DashboardContent>
    </>
  )
}
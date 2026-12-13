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
    <DashboardContent
      role="CITIZEN"
      description="Track and manage your reported civic issues."
      cards={cards}
      totalField="totalReportedIssues"
    />
  )
}
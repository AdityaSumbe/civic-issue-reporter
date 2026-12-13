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
    <DashboardContent
      role="OFFICER"
      description="Manage assigned issues and monitor resolution performance."
      cards={cards}
      totalField="totalAssignedIssues"
    />
  )
}
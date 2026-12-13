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
  return (
    <DashboardContent
      role="ADMIN"
      description="Monitor civic issues, users and system-wide performance."
      cards={cards}
      totalField="totalIssues"
    >
      {(data) => (
        <DistributionChart
          title="Issue Priority Distribution"
          distribution={data.priorityDistribution}
        />
      )}
    </DashboardContent>
  )
}
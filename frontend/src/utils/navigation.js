import {
  LayoutDashboard,
  CirclePlus,
  ClipboardList,
  Bell,
  Clock,
  Users,
  Building2,
  Tags,
  ChartNoAxesCombined,
} from 'lucide-react'

export const navigation = {
  CITIZEN: [
    {
      label: 'Dashboard',
      path: '/citizen/dashboard',
      icon: LayoutDashboard,
    },
    {
      label: 'Report Issue',
      path: '/citizen/report',
      icon: CirclePlus,
    },
    {
      label: 'My Issues',
      path: '/citizen/issues',
      icon: ClipboardList,
    },
    {
      label: 'Notifications',
      path: '/citizen/notifications',
      icon: Bell,
    },
  ],

  OFFICER: [
    {
      label: 'Dashboard',
      path: '/officer/dashboard',
      icon: LayoutDashboard,
    },
    {
      label: 'Assigned Issues',
      path: '/officer/issues',
      icon: ClipboardList,
    },
    {
      label: 'Overdue Issues',
      path: '/officer/overdue',
      icon: Clock,
    },
    {
      label: 'Notifications',
      path: '/officer/notifications',
      icon: Bell,
    },
  ],

  ADMIN: [
    {
      label: 'Dashboard',
      path: '/admin/dashboard',
      icon: LayoutDashboard,
    },
    {
      label: 'All Issues',
      path: '/admin/issues',
      icon: ClipboardList,
    },
    {
      label: 'Officers',
      path: '/admin/officers',
      icon: Users,
    },
    {
      label: 'Departments',
      path: '/admin/departments',
      icon: Building2,
    },
    {
      label: 'Categories',
      path: '/admin/categories',
      icon: Tags,
    },
    {
      label: 'Analytics',
      path: '/admin/analytics',
      icon: ChartNoAxesCombined,
    },
    {
      label: 'Notifications',
      path: '/admin/notifications',
      icon: Bell,
    },
  ],
}
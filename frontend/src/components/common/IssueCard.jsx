import { Link } from 'react-router-dom'

import {
  MapPin,
  CalendarDays,
  ArrowRight,
  UserRound,
} from 'lucide-react'

import StatusBadge from './StatusBadge'
import PriorityBadge from './PriorityBadge'

import { formatDateTime } from '../../utils/formatters'

export default function IssueCard({ issue, basePath }) {
  return (
    <article className="bg-white border border-slate-200
      rounded-xl p-5 shadow-sm hover:shadow-md
      transition-shadow flex flex-col">

      <div className="flex flex-wrap justify-between gap-3 mb-4">

        <span className="text-xs font-semibold text-slate-500">
          {issue.issueNumber || `#${issue.id}`}
        </span>

        <StatusBadge status={issue.status} />

      </div>

      <h3 className="text-lg font-semibold text-slate-900">
        {issue.title}
      </h3>

      <p className="text-sm text-slate-500 mt-2 line-clamp-2">
        {issue.description}
      </p>

      <div className="flex flex-wrap items-center gap-2 mt-4">

        <PriorityBadge priority={issue.priority} />

        <span className="text-xs text-slate-600
          bg-slate-100 px-3 py-1 rounded-full">
          {issue.categoryName || 'Uncategorized'}
        </span>

        {issue.overdue && (
          <span className="text-xs font-semibold
            text-red-600 bg-red-50 px-3 py-1 rounded-full">
            Overdue
          </span>
        )}

      </div>

      <div className="space-y-3 mt-5 text-sm text-slate-600">

        <div className="flex items-start gap-2">
          <MapPin size={17} className="shrink-0" />
          {issue.address || 'Address not provided'}
        </div>

        <div className="flex items-center gap-2">
          <UserRound size={17} />
          {issue.assignedToName || 'Officer not assigned'}
        </div>

        <div className="flex items-center gap-2">
          <CalendarDays size={17} />
          {formatDateTime(issue.createdAt)}
        </div>

      </div>

      <div className="mt-auto pt-5">

        <Link
          to={`${basePath}/${issue.id}`}
          className="flex items-center justify-between
            border-t border-slate-100 pt-4
            text-blue-600 font-medium text-sm"
        >
          View Details
          <ArrowRight size={18} />
        </Link>

      </div>

    </article>
  )
}
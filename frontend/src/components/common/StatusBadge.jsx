const statusColors = {
  OPEN: 'bg-blue-100 text-blue-700',
  ASSIGNED: 'bg-purple-100 text-purple-700',
  IN_PROGRESS: 'bg-amber-100 text-amber-700',
  RESOLVED: 'bg-green-100 text-green-700',
  VERIFIED: 'bg-emerald-100 text-emerald-700',
  REOPENED: 'bg-orange-100 text-orange-700',
  REJECTED: 'bg-red-100 text-red-700',
}

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-flex rounded-full
      px-3 py-1 text-xs font-semibold
      ${statusColors[status] || 'bg-slate-100 text-slate-600'}`}>

      {status?.replaceAll('_', ' ') || 'UNKNOWN'}

    </span>
  )
}
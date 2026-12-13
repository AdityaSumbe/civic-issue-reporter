const priorityColors = {
  LOW: 'bg-slate-100 text-slate-600',
  MEDIUM: 'bg-blue-100 text-blue-700',
  HIGH: 'bg-orange-100 text-orange-700',
  CRITICAL: 'bg-red-100 text-red-700',
}

export default function PriorityBadge({ priority }) {
  return (
    <span className={`inline-flex rounded-full
      px-3 py-1 text-xs font-semibold
      ${priorityColors[priority] || 'bg-slate-100 text-slate-600'}`}>

      {priority || 'UNKNOWN'}

    </span>
  )
}
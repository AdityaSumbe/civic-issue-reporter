const colors = {
  blue: 'bg-blue-50 text-blue-600',
  green: 'bg-green-50 text-green-600',
  amber: 'bg-amber-50 text-amber-600',
  red: 'bg-red-50 text-red-600',
  purple: 'bg-purple-50 text-purple-600',
  slate: 'bg-slate-100 text-slate-600',
}

export default function StatCard({
  title,
  value,
  icon: Icon,
  color = 'blue',
  description,
}) {
  return (
    <div className="bg-white border border-slate-200
      rounded-xl p-5 shadow-sm hover:shadow-md
      transition-shadow">

      <div className="flex items-center justify-between gap-3">

        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>

        {Icon && (
          <div className={`p-3 rounded-xl
            ${colors[color] || colors.blue}`}>

            <Icon size={22} />

          </div>
        )}

      </div>

      <p className="text-3xl font-bold text-slate-900 mt-3">
        {value ?? '—'}
      </p>

      {description && (
        <p className="text-xs text-slate-500 mt-2">
          {description}
        </p>
      )}

    </div>
  )
}
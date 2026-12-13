import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts'

import EmptyState from '../common/EmptyState'

export default function ResolutionChart({
  total,
  resolved,
}) {
  const rate = total > 0
    ? ((resolved / total) * 100).toFixed(2)
    : '0.00'

  const data = [
    {
      name: 'Resolved or verified',
      value: resolved,
      color: '#22c55e',
    },
    {
      name: 'Other statuses',
      value: Math.max(0, total - resolved),
      color: '#e2e8f0',
    },
  ]

  return (
    <div className="bg-white border border-slate-200
      rounded-xl p-5 shadow-sm min-w-0">

      <h2 className="text-lg font-semibold text-slate-900">
        Resolution Overview
      </h2>

      {total === 0 ? (
        <EmptyState title="No issues available" />
      ) : (
        <>
          <div className="relative h-64">

            <ResponsiveContainer width="100%" height="100%">
              <PieChart>

                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={70}
                  outerRadius={95}
                  startAngle={90}
                  endAngle={-270}
                  stroke="none"
                >
                  {data.map((item) => (
                    <Cell
                      key={item.name}
                      fill={item.color}
                    />
                  ))}
                </Pie>

                <Tooltip />

              </PieChart>
            </ResponsiveContainer>

            <div className="absolute inset-0 flex flex-col
              items-center justify-center pointer-events-none">

              <span className="text-3xl font-bold text-slate-900">
                {rate}%
              </span>

              <span className="text-sm text-slate-500">
                Resolution rate
              </span>

            </div>

          </div>

          <div className="flex flex-wrap justify-center gap-5">
            {data.map((item) => (
              <div key={item.name}
                className="flex items-center gap-2">

                <span
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: item.color }}
                />

                <span className="text-sm text-slate-600">
                  {item.name}: {item.value}
                </span>

              </div>
            ))}
          </div>
        </>
      )}

    </div>
  )
}
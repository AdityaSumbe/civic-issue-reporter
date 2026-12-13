import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts'

import EmptyState from '../common/EmptyState'

const colors = {
  OPEN: '#3b82f6',
  ASSIGNED: '#8b5cf6',
  IN_PROGRESS: '#f59e0b',
  RESOLVED: '#22c55e',
  VERIFIED: '#059669',
  REOPENED: '#f97316',
  REJECTED: '#ef4444',
  LOW: '#94a3b8',
  MEDIUM: '#3b82f6',
  HIGH: '#f97316',
  CRITICAL: '#dc2626',
}

export default function DistributionChart({
  title,
  distribution = {},
}) {
  const data = Object.entries(distribution || {}).map(
    ([key, value]) => ({
      key,
      name: key.replaceAll('_', ' '),
      count: value,
    })
  )

  const hasData = data.some((item) => item.count > 0)

  return (
    <div className="bg-white border border-slate-200
      rounded-xl p-5 shadow-sm min-w-0">

      <h2 className="text-lg font-semibold text-slate-900 mb-5">
        {title}
      </h2>

      {!hasData ? (
        <EmptyState
          title="No issue data"
          description="Statistics will appear when issues are available."
        />
      ) : (
        <div className="w-full h-80">

          <ResponsiveContainer width="100%" height="100%">

            <BarChart
              data={data}
              margin={{ top: 10, right: 10, left: -15, bottom: 40 }}
            >

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e2e8f0"
              />

              <XAxis
                dataKey="name"
                tick={{ fontSize: 10 }}
                angle={-30}
                textAnchor="end"
                interval={0}
                height={65}
              />

              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 12 }}
              />

              <Tooltip
                formatter={(value) => [value, 'Issues']}
              />

              <Bar
                dataKey="count"
                radius={[5, 5, 0, 0]}
                maxBarSize={55}
              >
                {data.map((item) => (
                  <Cell
                    key={item.key}
                    fill={colors[item.key] || '#2563eb'}
                  />
                ))}
              </Bar>

            </BarChart>

          </ResponsiveContainer>

        </div>
      )}

    </div>
  )
}
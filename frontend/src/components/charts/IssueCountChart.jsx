import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'

import EmptyState from '../common/EmptyState'

export default function IssueCountChart({
  title,
  items = [],
  nameKey,
  color = '#2563eb',
  fallbackName = 'Unassigned',
}) {
  const data = (items || [])
    .map((item) => ({
      name: item[nameKey] || fallbackName,
      count: item.issueCount,
    }))
    .sort((a, b) => b.count - a.count)

  const hasData = data.some(
    (item) => item.count > 0
  )

  const height = Math.max(
    280,
    data.length * 45 + 40
  )

  return (
    <div className="bg-white border border-slate-200
      rounded-xl p-5 shadow-sm min-w-0">

      <h2 className="text-lg font-semibold
        text-slate-900 mb-5">
        {title}
      </h2>

      {!hasData ? (
        <EmptyState
          title="No issue data"
          description="Statistics will appear when issues are available."
        />
      ) : (
        <div
          className="w-full"
          style={{ height }}
        >
          <ResponsiveContainer
            width="100%"
            height="100%"
          >
            <BarChart
              data={data}
              layout="vertical"
              margin={{
                top: 5,
                right: 15,
                left: 0,
                bottom: 5,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                horizontal={false}
                stroke="#e2e8f0"
              />

              <XAxis
                type="number"
                allowDecimals={false}
                tick={{ fontSize: 12 }}
              />

              <YAxis
                type="category"
                dataKey="name"
                width={110}
                tick={{ fontSize: 11 }}
              />

              <Tooltip
                formatter={(value) => [
                  value,
                  'Issues',
                ]}
              />

              <Bar
                dataKey="count"
                fill={color}
                radius={[0, 5, 5, 0]}
                maxBarSize={30}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
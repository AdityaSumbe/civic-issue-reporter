import { RefreshCw, AlertCircle } from 'lucide-react'

import useAuth from '../../hooks/useAuth'
import useDashboard from '../../hooks/useDashboard'

import PageHeader from './PageHeader'
import StatCard from './StatCard'
import LoadingSpinner from './LoadingSpinner'

import DistributionChart
  from '../charts/DistributionChart'

import ResolutionChart
  from '../charts/ResolutionChart'

export default function DashboardContent({
  role,
  description,
  cards,
  totalField,
  children,
}) {
  const { user } = useAuth()

  const {
    data,
    loading,
    error,
    refresh,
  } = useDashboard(role)

  return (
    <>
      <PageHeader
        title={`Welcome, ${user.name}`}
        description={description}
      >
        <button
          onClick={refresh}
          disabled={loading}
          className="flex items-center gap-2 bg-white
            border border-slate-200 rounded-lg px-4 py-2
            text-sm font-medium text-slate-700
            hover:bg-slate-100 cursor-pointer
            disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={loading ? 'animate-spin' : ''}
          />

          Refresh
        </button>
      </PageHeader>

      {loading ? (
        <LoadingSpinner message="Loading dashboard statistics..." />
      ) : error ? (
        <div role="alert"
          className="bg-red-50 border border-red-200
            rounded-xl p-6 text-red-700">

          <div className="flex items-center gap-2 font-semibold">
            <AlertCircle size={20} />
            Unable to load dashboard
          </div>

          <p className="text-sm mt-2">{error}</p>

          <button
            onClick={refresh}
            className="mt-4 px-4 py-2 bg-red-600
              text-white rounded-lg cursor-pointer"
          >
            Try again
          </button>

        </div>
      ) : data && (
        <div className="space-y-6">

          <div className="grid grid-cols-1 sm:grid-cols-2
            xl:grid-cols-4 gap-4">

            {cards.map((card) => (
              <StatCard
                key={card.field}
                title={card.title}
                icon={card.icon}
                color={card.color}
                description={card.description}
                value={
                  card.format
                    ? card.format(data[card.field])
                    : data[card.field]
                }
              />
            ))}

          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

            <DistributionChart
              title="Issue Status Distribution"
              distribution={data.statusDistribution}
            />

            <ResolutionChart
              total={data[totalField]}
              resolved={data.resolvedIssues}
            />

          </div>

          {children?.(data)}

        </div>
      )}
    </>
  )
}
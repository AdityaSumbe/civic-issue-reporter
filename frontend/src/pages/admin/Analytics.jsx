import {
  ClipboardList,
  Activity,
  CircleCheck,
  ShieldCheck,
  TrendingUp,
  Timer,
  AlarmClock,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react'

import useDashboard from '../../hooks/useDashboard'

import PageHeader from '../../components/common/PageHeader'
import StatCard from '../../components/common/StatCard'
import LoadingSpinner from '../../components/common/LoadingSpinner'

import DistributionChart from '../../components/charts/DistributionChart'
import ResolutionChart from '../../components/charts/ResolutionChart'
import IssueCountChart from '../../components/charts/IssueCountChart'

export default function Analytics() {
  const {
    data,
    loading,
    error,
    refresh,
  } = useDashboard('ADMIN')

  return (
    <>
      <PageHeader
        title="System Analytics"
        description="Monitor civic issue statistics, service performance and resolution efficiency."
      >
        <button
          onClick={refresh}
          disabled={loading}
          className="flex items-center gap-2
            bg-white border border-slate-200
            rounded-lg px-4 py-2 text-sm
            font-medium text-slate-700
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
        <LoadingSpinner message="Loading system analytics..." />
      ) : error ? (
        <div
          role="alert"
          className="bg-red-50 border border-red-200
            rounded-xl p-5 text-red-700"
        >
          <p>{error}</p>

          <button
            onClick={refresh}
            className="mt-3 font-medium underline"
          >
            Try again
          </button>
        </div>
      ) : data && (
        <div className="space-y-6">

          {/* Key performance indicators */}

          <div className="grid grid-cols-1
            sm:grid-cols-2 xl:grid-cols-4 gap-4">

            <StatCard
              title="Total Issues"
              value={data.totalIssues}
              icon={ClipboardList}
              color="blue"
            />

            <StatCard
              title="Active Issues"
              value={data.activeIssues}
              icon={Activity}
              color="amber"
            />

            <StatCard
              title="Resolved Issues"
              value={data.resolvedIssues}
              icon={CircleCheck}
              color="green"
              description="Includes verified issues"
            />

            <StatCard
              title="Verified Issues"
              value={data.verifiedIssues}
              icon={ShieldCheck}
              color="green"
            />

            <StatCard
              title="Resolution Rate"
              value={`${data.resolutionRate.toFixed(2)}%`}
              icon={TrendingUp}
              color="green"
            />

            <StatCard
              title="Average Resolution Time"
              value={
                data.averageResolutionHours == null
                  ? 'N/A'
                  : `${data.averageResolutionHours.toFixed(2)} hrs`
              }
              icon={Timer}
              color="purple"
            />

            <StatCard
              title="Overdue Issues"
              value={data.overdueIssues}
              icon={AlarmClock}
              color="red"
            />

            <StatCard
              title="Escalated Issues"
              value={data.escalatedIssues}
              icon={AlertTriangle}
              color="red"
            />

          </div>

          {/* Status and resolution statistics */}

          <div className="grid grid-cols-1
            xl:grid-cols-2 gap-6">

            <DistributionChart
              title="Issue Status Distribution"
              distribution={data.statusDistribution}
            />

            <ResolutionChart
              total={data.totalIssues}
              resolved={data.resolvedIssues}
            />

          </div>

          {/* Priority statistics */}

          <DistributionChart
            title="Issue Priority Distribution"
            distribution={data.priorityDistribution}
          />

          {/* Category and department statistics */}

          <div className="grid grid-cols-1
            xl:grid-cols-2 gap-6">

            <IssueCountChart
              title="Category-wise Issues"
              items={data.categoryDistribution}
              nameKey="categoryName"
              fallbackName="Uncategorized"
              color="#2563eb"
            />

            <IssueCountChart
              title="Department-wise Issues"
              items={data.departmentDistribution}
              nameKey="departmentName"
              fallbackName="Unassigned"
              color="#8b5cf6"
            />

          </div>

        </div>
      )}
    </>
  )
}
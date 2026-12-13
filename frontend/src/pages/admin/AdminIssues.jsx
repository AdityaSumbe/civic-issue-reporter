import IssueList from '../../components/common/IssueList'

export default function AdminIssues({
  overdueOnly = false,
}) {
  return (
    <IssueList
      key={overdueOnly ? 'overdue' : 'all'}
      title={
        overdueOnly
          ? 'Overdue Issues'
          : 'All Civic Issues'
      }
      description={
        overdueOnly
          ? 'Monitor issues that have exceeded their resolution deadlines.'
          : 'Monitor, assign and manage civic issues across the system.'
      }
      basePath="/admin/issues"
      overdueOnly={overdueOnly}
    />
  )
}
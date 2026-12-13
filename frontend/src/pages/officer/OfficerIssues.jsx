import IssueList from '../../components/common/IssueList'

export default function OfficerIssues({
  overdueOnly = false,
}) {
  return (
    <IssueList
      key={overdueOnly ? 'overdue' : 'assigned'}
      title={
        overdueOnly
          ? 'Overdue Issues'
          : 'Assigned Issues'
      }
      description={
        overdueOnly
          ? 'Manage issues that have exceeded their resolution deadlines.'
          : 'View, search and manage your assigned civic issues.'
      }
      basePath="/officer/issues"
      overdueOnly={overdueOnly}
    />
  )
}
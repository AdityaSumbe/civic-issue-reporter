import api from './axios'

export async function createIssue(data) {
  const response = await api.post('/issues', data)
  return response.data
}

export async function getMyIssues(page = 0, size = 10, signal) {
  const response = await api.get('/issues/my', {
    params: {
      page,
      size,
      sort: 'createdAt,desc',
    },
    signal,
  })

  return response.data
}

export async function getIssueById(id, signal) {
  const response = await api.get(`/issues/${id}`, { signal })
  return response.data
}

export async function getIssueHistory(id, signal) {
  const response = await api.get(`/issues/${id}/history`, { signal })
  return response.data
}

export async function verifyIssue(id) {
  const response = await api.patch(`/issues/${id}/verify`)
  return response.data
}

export async function reopenIssue(id, remarks) {
  const response = await api.patch(`/issues/${id}/reopen`, {
    status: 'REOPENED',
    remarks,
  })

  return response.data
}

export async function getAllIssues(params = {}, signal) {
  const response = await api.get('/issues', {
    params,
    signal,
  })

  return response.data
}

export async function getOverdueIssues(params = {}, signal) {
  const response = await api.get('/issues/overdue', {
    params,
    signal,
  })

  return response.data
}

export async function updateIssueStatus(id, status, remarks) {
  const response = await api.patch(`/issues/${id}/status`, {
    status,
    remarks,
  })

  return response.data
}

export async function assignOfficer(id, officerId) {
  const response = await api.patch(`/issues/${id}/assign`, {
    officerId,
  })

  return response.data
}

export async function assignDepartment(id, departmentId) {
  const response = await api.patch(`/issues/${id}/department`, {
    departmentId,
  })

  return response.data
}
import api from './axios'

export async function getDashboard(role, signal) {
  const endpoints = {
    CITIZEN: '/dashboard/citizen',
    OFFICER: '/dashboard/officer',
    ADMIN: '/dashboard/admin',
  }

  const endpoint = endpoints[role]

  if (!endpoint) {
    throw new Error('Invalid dashboard role')
  }

  const response = await api.get(endpoint, { signal })

  return response.data
}
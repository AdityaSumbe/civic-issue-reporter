import api from './axios'

export async function suggestIssue(data, signal) {
  const response = await api.post('/ai/suggestions', data, {
    signal,
  })

  return response.data
}
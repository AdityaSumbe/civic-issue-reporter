import api from './axios'

export async function uploadImage(file) {
  const formData = new FormData()

  formData.append('file', file)

  const response = await api.post('/images/upload', formData)

  return response.data
}

export async function getProtectedImage(imageUrl, signal) {
  if (
    typeof imageUrl !== 'string' ||
    !/^\/api\/images\/[a-zA-Z0-9_.-]+\.(jpg|jpeg|png)$/i.test(imageUrl)
  ) {
    throw new Error('Invalid image URL')
  }

  const endpoint = imageUrl.slice('/api'.length)

  const response = await api.get(endpoint, {
    responseType: 'blob',
    signal,
  })

  return response.data
}
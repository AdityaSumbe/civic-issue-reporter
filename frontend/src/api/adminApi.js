import api from './axios'

// Officer Management

export async function getOfficers(signal) {
  const response = await api.get('/users/officers', {
    signal,
  })

  return response.data
}

export async function createOfficer(data) {
  const response = await api.post('/users/officers', data)

  return response.data
}

// Category Management

export async function getCategories(signal) {
  const response = await api.get('/categories', {
    signal,
  })

  return response.data
}

export async function createCategory(data) {
  const response = await api.post('/categories', data)

  return response.data
}

export async function updateCategory(id, data) {
  const response = await api.put(`/categories/${id}`, data)

  return response.data
}

export async function deleteCategory(id) {
  await api.delete(`/categories/${id}`)
}

// Officer Category Mapping

export async function getCategoryOfficers(id, signal) {
  const response = await api.get(
    `/categories/${id}/officers`,
    { signal }
  )

  return response.data
}

export async function mapOfficer(categoryId, officerId) {
  await api.post(
    `/categories/${categoryId}/officers/${officerId}`
  )
}

export async function removeOfficerMapping(
  categoryId,
  officerId
) {
  await api.delete(
    `/categories/${categoryId}/officers/${officerId}`
  )
}

// Department Management

export async function getDepartments(signal) {
  const response = await api.get('/departments', {
    signal,
  })

  return response.data
}

export async function createDepartment(data) {
  const response = await api.post('/departments', data)

  return response.data
}

export async function updateDepartment(id, data) {
  const response = await api.put(
    `/departments/${id}`,
    data
  )

  return response.data
}

export async function activateDepartment(id) {
  const response = await api.patch(
    `/departments/${id}/activate`
  )

  return response.data
}

export async function deactivateDepartment(id) {
  const response = await api.patch(
    `/departments/${id}/deactivate`
  )

  return response.data
}
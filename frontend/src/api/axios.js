import axios from 'axios'

import {
  getToken,
  clearAuth,
} from '../utils/authStorage'

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || '/api'

const api = axios.create({
  baseURL: API_BASE_URL,

  timeout: 90000,

  headers: {
    Accept: 'application/json',
  },
})

function isAuthRequest(url) {
  return (
    url === '/auth/login' ||
    url === '/auth/register'
  )
}

// Attach JWT only to trusted API requests.
api.interceptors.request.use(
  (config) => {
    const url = config.url || ''

    // All API modules must use relative endpoint paths.
    if (
      !url.startsWith('/') ||
      url.startsWith('//') ||
      url.includes('\\')
    ) {
      throw new Error('Invalid API endpoint')
    }

    // Prevent individual requests overriding the API base URL.
    if (config.baseURL !== API_BASE_URL) {
      throw new Error('Invalid API base URL')
    }

    const token = getToken()

    if (token && !isAuthRequest(url)) {
      config.headers.set(
        'Authorization',
        `Bearer ${token}`
      )
    } else {
      config.headers.delete('Authorization')
    }

    return config
  },

  (error) => Promise.reject(error)
)

// Handle expired or invalid authentication.
api.interceptors.response.use(
  (response) => response,

  (error) => {
    const requestUrl = error.config?.url

    const requestAuthorization =
      error.config?.headers?.get?.('Authorization')

    const currentToken = getToken()

    if (
      error.response?.status === 401 &&
      !isAuthRequest(requestUrl) &&
      currentToken &&
      requestAuthorization === `Bearer ${currentToken}`
    ) {
      clearAuth()

      window.dispatchEvent(
        new Event('auth:logout')
      )
    }

    return Promise.reject(error)
  }
)

export default api
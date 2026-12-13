import axios from 'axios'
import { getToken, clearAuth } from '../utils/authStorage'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',

  timeout: 90000,

  headers: {
    Accept: 'application/json',
  },
})

// Attach JWT to protected API requests.
api.interceptors.request.use(
  (config) => {
    const isAuthRequest =
      config.url === '/auth/login' ||
      config.url === '/auth/register'

    const token = getToken()

    if (token && !isAuthRequest) {
      config.headers.Authorization = `Bearer ${token}`
    }

    return config
  },

  (error) => Promise.reject(error)
)

// Handle expired or invalid authentication.
api.interceptors.response.use(
  (response) => response,

  (error) => {
    const isAuthRequest =
      error.config?.url === '/auth/login' ||
      error.config?.url === '/auth/register'

    if (error.response?.status === 401 && !isAuthRequest) {
      clearAuth()

      window.dispatchEvent(new Event('auth:logout'))
    }

    return Promise.reject(error)
  }
)

export default api
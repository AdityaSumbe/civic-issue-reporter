import { useState, useEffect } from 'react'

import { AuthContext } from './authContext'

import {
  loginUser,
  registerUser,
} from '../api/authApi'

import {
  getAuth,
  saveAuth,
  clearAuth,
  isTokenExpired,
} from '../utils/authStorage'

export default function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => getAuth())

  function establishSession(data) {
    if (
      !data.token ||
      !['CITIZEN', 'OFFICER', 'ADMIN'].includes(data.role) ||
      isTokenExpired(data.token)
    ) {
      throw new Error('Invalid authentication response')
    }

    saveAuth(data)
    setAuth(data)

    return data
  }

  async function login(credentials) {
    const data = await loginUser(credentials)

    return establishSession(data)
  }

  async function register(userData) {
    const data = await registerUser(userData)

    return establishSession(data)
  }

  function logout() {
    clearAuth()
    setAuth(null)
  }

  useEffect(() => {
    function handleLogout() {
      clearAuth()
      setAuth(null)
    }

    window.addEventListener('auth:logout', handleLogout)

    return () => {
      window.removeEventListener('auth:logout', handleLogout)
    }
  }, [])

  useEffect(() => {
    if (!auth?.token) return

    const interval = setInterval(() => {
      if (isTokenExpired(auth.token)) {
        clearAuth()
        setAuth(null)
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [auth?.token])

  const user = auth
    ? {
        userId: auth.userId,
        name: auth.name,
        email: auth.email,
        role: auth.role,
      }
    : null

  return (
    <AuthContext.Provider
      value={{
        user,
        token: auth?.token || null,
        isAuthenticated: Boolean(auth?.token),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
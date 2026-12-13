const AUTH_KEY = 'civic_auth'

export function isTokenExpired(token) {
  try {
    const payload = token.split('.')[1]
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/')
    const decoded = JSON.parse(atob(base64))

    return !Number.isFinite(decoded.exp) ||
      decoded.exp * 1000 <= Date.now()
  } catch {
    return true
  }
}

export function getAuth() {
  try {
    const stored = sessionStorage.getItem(AUTH_KEY)

    if (!stored) return null

    const auth = JSON.parse(stored)

    if (!auth.token || isTokenExpired(auth.token)) {
      clearAuth()
      return null
    }

    return auth
  } catch {
    clearAuth()
    return null
  }
}

export function saveAuth(auth) {
  sessionStorage.setItem(AUTH_KEY, JSON.stringify(auth))
}

export function clearAuth() {
  sessionStorage.removeItem(AUTH_KEY)
}

export function getToken() {
  return getAuth()?.token || null
}
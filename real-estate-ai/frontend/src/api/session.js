const ACCESS_TOKEN_KEY = "accessToken"
const REFRESH_TOKEN_KEY = "refreshToken"
const LEGACY_TOKEN_KEY = "token"

export function setAuthTokens({ accessToken, refreshToken, token }) {
  const nextAccessToken = accessToken || token || ""

  if (nextAccessToken) {
    localStorage.setItem(ACCESS_TOKEN_KEY, nextAccessToken)
    localStorage.setItem(LEGACY_TOKEN_KEY, nextAccessToken)
  }

  if (refreshToken) {
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken)
  }
}

export function getAccessToken() {
  return localStorage.getItem(ACCESS_TOKEN_KEY) || localStorage.getItem(LEGACY_TOKEN_KEY) || ""
}

export function getRefreshToken() {
  return localStorage.getItem(REFRESH_TOKEN_KEY) || ""
}

export function clearAuthTokens() {
  localStorage.removeItem(ACCESS_TOKEN_KEY)
  localStorage.removeItem(REFRESH_TOKEN_KEY)
  localStorage.removeItem(LEGACY_TOKEN_KEY)
}


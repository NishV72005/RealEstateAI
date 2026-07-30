import axios from "axios"
import { clearAuthTokens, getAccessToken, getRefreshToken, setAuthTokens } from "./session"

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://estate-ai-backend-wbfh.onrender.com"

const http = axios.create({
  baseURL: API_BASE_URL,
})

http.interceptors.request.use((config) => {
  const token = getAccessToken()

  if (token) {
    config.headers = config.headers || {}
    config.headers.authorization = `Bearer ${token}`
  }

  return config
})

http.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config || {}
    const status = error.response?.status
    const refreshToken = getRefreshToken()

    const shouldRefresh =
      status === 401 &&
      !originalRequest._retry &&
      Boolean(refreshToken) &&
      !String(originalRequest.url || "").includes("/token/refresh")

    if (!shouldRefresh) {
      return Promise.reject(error)
    }

    originalRequest._retry = true

    try {
      const refreshResponse = await axios.post(`${API_BASE_URL}/token/refresh`, {
        refreshToken,
      })

      setAuthTokens(refreshResponse.data || {})
      const nextAccessToken = getAccessToken()

      originalRequest.headers = originalRequest.headers || {}
      originalRequest.headers.authorization = `Bearer ${nextAccessToken}`

      return http(originalRequest)
    } catch (refreshError) {
      clearAuthTokens()
      return Promise.reject(refreshError)
    }
  }
)

export default http


import axios from 'axios'
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  logoutUser,
  setTokens,
} from './auth'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

// Request timing map for monitoring
const requestTimes = new Map<string, number>()

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 second timeout
})

api.interceptors.request.use(
  (config) => {
    const token = getAccessToken()
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }
    // Store request start time
    requestTimes.set(config.url || '', Date.now())
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

api.interceptors.response.use(
  (response) => {
    // Log response time for monitoring
    const startTime = requestTimes.get(response.config.url || '')
    if (startTime) {
      const duration = Date.now() - startTime
      if (duration > 1000) {
      }
      requestTimes.delete(response.config.url || '')
    }
    return response
  },
  async (error) => {
    const originalRequest = error.config

    // Clean up request timing
    if (originalRequest?.url) {
      requestTimes.delete(originalRequest.url)
    }

    if (!originalRequest || originalRequest._retry) {
      return Promise.reject(error)
    }

    if (error.response?.status === 401) {
      const refreshToken = getRefreshToken()
      if (!refreshToken) {
        clearTokens()
        logoutUser('/auth/login')
        return Promise.reject(error)
      }

      originalRequest._retry = true
      try {
        const response = await axios.post(`${API_URL}/api/auth/refresh`, {
          refreshToken,
        })

        const { accessToken, refreshToken: newRefreshToken } = response.data
        setTokens(accessToken, newRefreshToken)
        originalRequest.headers.Authorization = `Bearer ${accessToken}`
        return api(originalRequest)
      } catch (refreshError) {
        clearTokens()
        logoutUser('/auth/login')
        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  }
)

export default api

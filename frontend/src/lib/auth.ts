'use client'

import { useAuthStore } from '@/store/auth-store'

export const ACCESS_TOKEN_KEY = 'accessToken'
export const REFRESH_TOKEN_KEY = 'refreshToken'

export const getAccessToken = () => {
  const state = useAuthStore.getState()
  if (state.accessToken) return state.accessToken
  if (typeof window !== 'undefined') return window.localStorage.getItem(ACCESS_TOKEN_KEY)
  return null
}

export const getRefreshToken = () => {
  const state = useAuthStore.getState()
  if (state.refreshToken) return state.refreshToken
  if (typeof window !== 'undefined') return window.localStorage.getItem(REFRESH_TOKEN_KEY)
  return null
}

export const setTokens = (accessToken: string, refreshToken: string) => {
  useAuthStore.setState({ accessToken, refreshToken })
}

export const clearTokens = () => {
  useAuthStore.getState().logout()
}

export const logoutUser = (redirect = '/auth/login') => {
  useAuthStore.getState().logout()
  clearTokens()
  if (typeof window !== 'undefined') {
    window.location.href = redirect
  }
}

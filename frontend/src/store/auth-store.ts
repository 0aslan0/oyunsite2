import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import axios from 'axios'

interface User {
  id: string
  email: string
  username: string
  avatar?: string
  isAdmin: boolean
  isVerified: boolean
}

interface AuthState {
  user: User | null
  accessToken: string | null
  refreshToken: string | null
  setAuth: (user: User, accessToken: string, refreshToken: string) => void
  logout: () => void
  updateUser: (user: Partial<User>) => void
  login: (email: string, password: string) => Promise<void>
  register: (email: string, username: string, password: string) => Promise<void>
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      setAuth: (user, accessToken, refreshToken) =>
        set({ user, accessToken, refreshToken }),
      logout: () =>
        set({ user: null, accessToken: null, refreshToken: null }),
      updateUser: (updates) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...updates } : null,
        })),
      login: async (email: string, password: string) => {
        try {
          const response = await axios.post('http://localhost:3001/api/auth/login', {
            email,
            password
          })
          const { user, accessToken, refreshToken } = response.data
          set({ user, accessToken, refreshToken })
        } catch (error) {
          console.error('Login failed:', error)
          throw error
        }
      },
      register: async (email: string, username: string, password: string) => {
        try {
          const response = await axios.post('http://localhost:3001/api/auth/register', {
            email,
            username,
            password
          })
          const { user, accessToken, refreshToken } = response.data
          set({ user, accessToken, refreshToken })
        } catch (error) {
          console.error('Registration failed:', error)
          throw error
        }
      },
    }),
    {
      name: 'auth-storage',
    }
  )
)

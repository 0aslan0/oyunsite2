import { useEffect, useState } from 'react'
import { useAuthStore } from '@/store/auth-store'
import api from '@/lib/api'

export function useAutoGuest() {
  const user = useAuthStore((state) => state.user)
  const setAuth = useAuthStore((state) => state.setAuth)
  const [guestLoading, setGuestLoading] = useState(false)
  const [guestError, setGuestError] = useState<string | null>(null)

  useEffect(() => {
    if (user) return
    if (typeof window === 'undefined') return

    let cancelled = false

    const createGuest = async () => {
      setGuestLoading(true)
      setGuestError(null)
      try {
        const response = await api.post('/auth/guest')
        const { user: guestUser, accessToken, refreshToken } = response.data
        if (!cancelled) {
          setAuth(guestUser, accessToken, refreshToken)
        }
      } catch {
        if (!cancelled) {
          setGuestError('Guest login failed')
        }
      } finally {
        if (!cancelled) {
          setGuestLoading(false)
        }
      }
    }

    createGuest()

    return () => { cancelled = true }
  }, [user, setAuth])

  return { guestLoading, guestError, isGuest: !!user && user.isGuest }
}

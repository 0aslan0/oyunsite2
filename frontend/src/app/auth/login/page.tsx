'use client'

import { PremiumNavbar } from '@/components/navigation/premium-navbar'
import { EnhancedButton } from '@/components/ui/enhanced-button'
import { motion } from 'framer-motion'
import { useLanguage } from '@/contexts/language-context'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/auth-store'
import { 
  User, 
  Lock, 
  ArrowRight, 
  Sparkles,
  Shield,
  AlertCircle
} from 'lucide-react'
import { useState } from 'react'
import api from '@/lib/api'
import { toast } from 'react-hot-toast'

export default function LoginPage() {
  const { t } = useLanguage()
  const router = useRouter()
  const login = useAuthStore((state) => state.login)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (e?: React.FormEvent | React.MouseEvent) => {
    e?.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      await login(email, password)
      toast.success('Giriş başarılı!')
      router.push('/')
    } catch (err: any) {
      setError(err.response?.data?.message || 'Giriş başarısız')
      toast.error('Giriş başarısız')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-bg-primary via-bg-secondary to-bg-tertiary flex items-center justify-center p-4">
      <PremiumNavbar />
        
        <div className="container-custom max-w-md">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card rounded-3xl p-8"
          >
            {/* Header */}
            <div className="text-center mb-8">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring' }}
                className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-500 to-pink-500 flex items-center justify-center mx-auto mb-4 shadow-glow"
              >
                <User className="w-10 h-10 text-white" />
              </motion.div>
              <h1 className="text-h3 gradient-text mb-2">{t('nav.login')}</h1>
              <p className="text-text-tertiary">Hesabına giriş yap</p>
            </div>

            {/* Form */}
            <form onSubmit={handleLogin} className="space-y-6">
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 rounded-xl bg-red-500/20 border border-red-500/30 flex items-center gap-3 text-red-400"
                >
                  <AlertCircle className="w-5 h-5" />
                  <span>{error}</span>
                </motion.div>
              )}

              <div>
                <label className="block text-sm font-medium mb-2">Email</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-text-tertiary w-5 h-5" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="email@example.com"
                    className="input-base pl-12"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Şifre</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-text-tertiary w-5 h-5" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="•••••••••"
                    className="input-base pl-12"
                    required
                  />
                </div>
              </div>

              <EnhancedButton
                onClick={handleLogin}
                disabled={isLoading}
                variant="primary"
                size="lg"
                className="w-full"
                type="submit"
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Giriş yapılıyor...</span>
                  </>
                ) : (
                  <>
                    <span className="font-bold">Giriş Yap</span>
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </EnhancedButton>
            </form>

            {/* Footer */}
            <div className="mt-8 text-center space-y-4">
              <p className="text-text-tertiary text-sm">
                Hesabın yok mu?{' '}
                <a href="/auth/register" className="text-primary-400 hover:text-primary-300 font-medium">
                  Kayıt ol
                </a>
              </p>
              
              <div className="flex items-center justify-center gap-2 text-xs text-text-tertiary">
                <Shield className="w-4 h-4" />
                <span>Güvenli giriş sistemi</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
  )
}

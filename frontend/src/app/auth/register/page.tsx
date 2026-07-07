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
  Mail, 
  UserPlus, 
  ArrowRight, 
  Sparkles,
  Shield,
  CheckCircle,
  AlertCircle
} from 'lucide-react'
import { useState } from 'react'
import api from '@/lib/api'
import { toast } from 'react-hot-toast'

export default function RegisterPage() {
  const { t } = useLanguage()
  const router = useRouter()
  const register = useAuthStore((state) => state.register)
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleRegister = async (e?: React.FormEvent | React.MouseEvent) => {
    e?.preventDefault()
    setIsLoading(true)
    setError('')

    if (formData.password !== formData.confirmPassword) {
      setError('Şifreler eşleşmiyor')
      toast.error('Şifreler eşleşmiyor')
      setIsLoading(false)
      return
    }

    try {
      await register(formData.email, formData.username, formData.password)
      setSuccess(true)
      toast.success('Kayıt başarılı!')
      setTimeout(() => router.push('/'), 2000)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Kayıt başarısız')
      toast.error('Kayıt başarısız')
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
                <UserPlus className="w-10 h-10 text-white" />
              </motion.div>
              <h1 className="text-h3 gradient-text mb-2">{t('nav.register')}</h1>
              <p className="text-text-tertiary">Yeni hesap oluştur</p>
            </div>

            {/* Success Message */}
            {success && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 rounded-xl bg-green-500/20 border border-green-500/30 flex items-center gap-3 text-green-400 mb-6"
              >
                <CheckCircle className="w-5 h-5" />
                <span>Kayıt başarılı! Yönlendiriliyorsunuz...</span>
              </motion.div>
            )}

            {/* Form */}
            {!success && (
              <form onSubmit={handleRegister} className="space-y-5">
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
                  <label className="block text-sm font-medium mb-2">Kullanıcı Adı</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-text-tertiary w-5 h-5" />
                    <input
                      type="text"
                      name="username"
                      value={formData.username}
                      onChange={handleChange}
                      placeholder="username"
                      className="input-base pl-12"
                      required
                      minLength={3}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-text-tertiary w-5 h-5" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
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
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="•••••••••"
                      className="input-base pl-12"
                      required
                      minLength={6}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Şifre Tekrar</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-text-tertiary w-5 h-5" />
                    <input
                      type="password"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="•••••••••"
                      className="input-base pl-12"
                      required
                      minLength={6}
                    />
                  </div>
                </div>

                <EnhancedButton
                  onClick={handleRegister}
                  disabled={isLoading}
                  variant="primary"
                  size="lg"
                  className="w-full"
                  type="submit"
                >
                  {isLoading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Kayıt olunuyor...</span>
                    </>
                  ) : (
                    <>
                      <span className="font-bold">Kayıt Ol</span>
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </EnhancedButton>
              </form>
            )}

            {/* Footer */}
            {!success && (
              <div className="mt-8 text-center space-y-4">
                <p className="text-text-tertiary text-sm">
                  Zaten hesabın var mı?{' '}
                  <a href="/auth/login" className="text-primary-400 hover:text-primary-300 font-medium">
                    Giriş yap
                  </a>
                </p>
                
                <div className="flex items-center justify-center gap-2 text-xs text-text-tertiary">
                  <Shield className="w-4 h-4" />
                  <span>Güvenli kayıt sistemi</span>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
  )
}

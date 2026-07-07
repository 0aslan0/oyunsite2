'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useLanguage } from '@/contexts/language-context'
import { useAuthStore } from '@/store/auth-store'
import { useRouter } from 'next/navigation'
import {
  Home,
  Play,
  User,
  LogOut,
  Menu,
  X,
  Globe,
  Lock,
  ChevronDown,
  Settings
} from 'lucide-react'
import Link from 'next/link'

export function PremiumNavbar() {
  const { language, setLanguage, t } = useLanguage()
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)
  const router = useRouter()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isQuickJoinOpen, setIsQuickJoinOpen] = useState(false)
  const [roomCode, setRoomCode] = useState('')

  const handleQuickJoin = () => {
    if (roomCode.length === 6) {
      router.push(`/game/${roomCode}`)
    }
  }

  const handleLogout = () => {
    logout()
    router.push('/')
  }

  const toggleLanguage = () => {
    setLanguage(language === 'tr' ? 'en' : 'tr')
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-card border-b border-white/10">
      <div className="container-custom">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <motion.div
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.6 }}
              className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-pink-500 flex items-center justify-center text-white font-bold text-xl shadow-lg group-hover:shadow-glow"
            >
              P
            </motion.div>
            <span className="text-h3 font-bold gradient-text hidden sm:block">
              PriceGuess
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            <NavLink href="/" icon={Home} label={t('nav.home')} />
            <NavLink href="/play" icon={Play} label={t('nav.play')} />
            <NavLink href="/profile" icon={User} label={t('nav.profile')} />
            <NavLink href="/admin" icon={Settings} label="Admin" />
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-4">
            {/* Language Toggle */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleLanguage}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
            >
              <Globe className="w-4 h-4" />
              <span className="text-sm font-medium">{language.toUpperCase()}</span>
            </motion.button>

            {/* Quick Join */}
            <div className="relative">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsQuickJoinOpen(!isQuickJoinOpen)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-primary-500 to-pink-500 text-white font-medium shadow-lg hover:shadow-glow transition-all"
              >
                <Lock className="w-4 h-4" />
                <span className="hidden sm:inline">{t('nav.quickJoin')}</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${isQuickJoinOpen ? 'rotate-180' : ''}`} />
              </motion.button>

              <AnimatePresence>
                {isQuickJoinOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute right-0 mt-2 w-64 glass-card rounded-xl p-4 shadow-2xl"
                  >
                    <div className="flex gap-2 mb-3">
                      {[1, 2, 3].map((i) => (
                        <input
                          key={i}
                          type="text"
                          maxLength={1}
                          value={roomCode[i - 1] || ''}
                          onChange={(e) => {
                            const newCode = roomCode.split('')
                            newCode[i - 1] = e.target.value.toUpperCase()
                            setRoomCode(newCode.join(''))
                            if (e.target.value && i < 3) {
                              (e.target.nextElementSibling as HTMLElement)?.focus()
                            }
                          }}
                          className="w-12 h-12 text-center text-xl font-bold rounded-lg bg-white/5 border border-white/10 focus:border-primary-500 focus:outline-none transition-colors"
                        />
                      ))}
                    </div>
                    <button
                      onClick={handleQuickJoin}
                      disabled={roomCode.length !== 6}
                      className="w-full py-2 rounded-lg bg-gradient-to-r from-primary-500 to-pink-500 text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-glow transition-all"
                    >
                      {t('nav.join')}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Auth Buttons */}
            {user ? (
              <div className="hidden md:flex items-center gap-3">
                <Link href="/profile">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                  >
                    <User className="w-4 h-4" />
                    <span className="font-medium">{user.username}</span>
                  </motion.button>
                </Link>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleLogout}
                  className="p-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </motion.button>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-3">
                <Link href="/auth/login">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors font-medium"
                  >
                    {t('nav.login')}
                  </motion.button>
                </Link>
                <Link href="/auth/register">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-4 py-2 rounded-lg bg-gradient-to-r from-primary-500 to-pink-500 text-white font-medium shadow-lg hover:shadow-glow transition-all"
                  >
                    {t('nav.register')}
                  </motion.button>
                </Link>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </motion.button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-white/10 bg-bg-secondary/95 backdrop-blur-xl"
          >
            <div className="container-custom py-4 space-y-4">
              <MobileNavLink href="/" icon={Home} label={t('nav.home')} />
              <MobileNavLink href="/play" icon={Play} label={t('nav.play')} />
              <MobileNavLink href="/profile" icon={User} label={t('nav.profile')} />
              <MobileNavLink href="/admin" icon={Settings} label="Admin" />

              {user ? (
                <>
                  <MobileNavLink href="/profile" icon={User} label={t('nav.profile')} />
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 w-full px-4 py-3 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"
                  >
                    <LogOut className="w-5 h-5" />
                    <span>{t('nav.logout')}</span>
                  </button>
                </>
              ) : (
                <>
                  <MobileNavLink href="/auth/login" icon={Lock} label={t('nav.login')} />
                  <MobileNavLink href="/auth/register" icon={User} label={t('nav.register')} />
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}

function NavLink({ href, icon: Icon, label }: { href: string; icon: any; label: string }) {
  return (
    <Link href={href}>
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors font-medium"
      >
        <Icon className="w-4 h-4" />
        <span>{label}</span>
      </motion.button>
    </Link>
  )
}

function MobileNavLink({ href, icon: Icon, label }: { href: string; icon: any; label: string }) {
  return (
    <Link href={href}>
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="flex items-center gap-3 w-full px-4 py-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors font-medium"
      >
        <Icon className="w-5 h-5" />
        <span>{label}</span>
      </motion.button>
    </Link>
  )
}
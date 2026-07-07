'use client'

import { useState, useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import { useLanguage } from '@/contexts/language-context'
import { useRouter } from 'next/navigation'
import { EnhancedButton } from '@/components/ui/enhanced-button'
import { Clock, Zap, Users, Star } from 'lucide-react'
import api from '@/lib/api'

interface DailyChallenge {
  id: string
  title: string
  description: string
  xpReward: number
  playerCount: number
  endsAt: string
  productName?: string
}

function FloatingOrb({ index, className }: { index: number; className?: string }) {
  const size = useMemo(() => 100 + Math.random() * 250, [])
  const x = useMemo(() => Math.random() * 100, [])
  const y = useMemo(() => Math.random() * 100, [])
  const duration = useMemo(() => 6 + Math.random() * 8, [])
  const colors = [
    'rgba(139, 92, 246, 0.08)',
    'rgba(236, 72, 153, 0.06)',
    'rgba(245, 158, 11, 0.05)',
    'rgba(16, 185, 129, 0.05)',
  ]

  return (
    <motion.div
      className={`absolute rounded-full blur-3xl pointer-events-none ${className || ''}`}
      style={{
        width: size,
        height: size,
        left: `${x}%`,
        top: `${y}%`,
        background: colors[index % colors.length],
      }}
      animate={{
        x: [0, 30, -20, 0],
        y: [0, -20, 30, 0],
        scale: [1, 1.1, 0.9, 1],
        opacity: [0.4, 0.8, 0.4, 0.6],
      }}
      transition={{
        duration,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    />
  )
}

const staggerVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.12, duration: 0.5, ease: 'easeOut' },
  }),
}

export function DailyChallenge() {
  const { t } = useLanguage()
  const router = useRouter()
  const [challenge, setChallenge] = useState<DailyChallenge | null>(null)
  const [timeLeft, setTimeLeft] = useState('')
  const [loading, setLoading] = useState(true)
  const [underHour, setUnderHour] = useState(false)

  useEffect(() => {
    const fetchChallenge = async () => {
      try {
        const response = await api.get('/products/daily-challenge')
        setChallenge(response.data)
      } catch {
        setChallenge(null)
      } finally {
        setLoading(false)
      }
    }
    fetchChallenge()
  }, [])

  useEffect(() => {
    if (!challenge?.endsAt) return
    const updateTimer = () => {
      const end = new Date(challenge.endsAt).getTime()
      const now = Date.now()
      const diff = end - now
      if (diff <= 0) {
        setTimeLeft('00:00:00')
        setUnderHour(false)
        return
      }
      setUnderHour(diff < 3600000)
      const h = Math.floor(diff / 3600000)
      const m = Math.floor((diff % 3600000) / 60000)
      const s = Math.floor((diff % 60000) / 1000)
      setTimeLeft(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`)
    }
    updateTimer()
    const interval = setInterval(updateTimer, 1000)
    return () => clearInterval(interval)
  }, [challenge?.endsAt])

  if (loading) {
    return (
      <div className="container-custom py-16">
        <div className="glass-card-heavy rounded-3xl p-8 md:p-12">
          <div className="skeleton h-8 w-48 mb-4 rounded-lg" />
          <div className="skeleton h-4 w-96 mb-6 rounded-lg" />
          <div className="flex flex-wrap gap-6">
            <div className="skeleton h-16 w-36 rounded-xl" />
            <div className="skeleton h-16 w-36 rounded-xl" />
            <div className="skeleton h-16 w-36 rounded-xl" />
          </div>
        </div>
      </div>
    )
  }

  if (!challenge) return null

  return (
    <div className="container-custom py-16">
      <motion.div
        initial={{ opacity: 0, y: 60 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-100px' }}
        transition={{ duration: 0.6 }}
      >
        <div className="relative rounded-3xl overflow-hidden group">
          {/* Animated gradient border */}
          <motion.div
            className="absolute inset-0 rounded-3xl opacity-40"
            style={{
              background: 'linear-gradient(135deg, #8b5cf6, #ec4899, #f59e0b, #34d399)',
              backgroundSize: '400% 400%',
            }}
            animate={{ backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
          />

          {/* Floating background orbs */}
          <div className="absolute inset-0">
            <FloatingOrb index={0} />
            <FloatingOrb index={1} />
            <FloatingOrb index={2} />
            <FloatingOrb index={3} />
          </div>

          {/* Card body */}
          <div className="relative m-[2px] rounded-[23px] glass-card-heavy p-8 md:p-12 overflow-hidden">
            {/* Blur overlay to soften gradient behind */}
            <div className="absolute inset-0 bg-bg-primary/70 backdrop-blur-sm -z-0" />

            <div className="relative z-10">
              {/* Header with spinning gradient ring behind Star */}
              <div className="flex items-center gap-3 mb-4">
                <div className="relative">
                  <motion.div
                    className="absolute -inset-3 rounded-full bg-gradient-to-r from-purple-600 via-pink-600 to-yellow-500 opacity-30 blur-sm"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
                  />
                  <div className="relative bg-purple-500/20 p-2 rounded-xl">
                    <Star className="w-6 h-6 text-yellow-500 animate-pulse-glow" />
                  </div>
                </div>
                <h2 className="text-h3 gradient-text">
                  {t('home.dailyChallenge.title') || 'Günlük Meydan Okuma'}
                </h2>
              </div>

              <p className="text-lg text-white/60 mb-8 max-w-2xl">
                {challenge.description || "Bugünün öne çıkan ürününün fiyatını tahmin et ve bonus XP kazan!"}
              </p>

              {/* Stagger stat cards */}
              <div className="flex flex-wrap gap-6 mb-8">
                {[
                  {
                    icon: Clock,
                    label: t('home.dailyChallenge.timeLeft') || 'Kalan Süre',
                    value: timeLeft || '23:59:59',
                    color: 'text-purple-400',
                    urgent: underHour,
                  },
                  {
                    icon: Users,
                    label: t('home.dailyChallenge.players') || 'Oyuncu',
                    value: `${challenge.playerCount?.toLocaleString() || '0'}`,
                    color: 'text-purple-400',
                    urgent: false,
                  },
                  {
                    icon: Zap,
                    label: t('home.dailyChallenge.reward') || 'Ödül',
                    value: `${challenge.xpReward?.toLocaleString() || '0'} XP`,
                    color: 'text-yellow-400',
                    urgent: false,
                  },
                ].map((stat, i) => {
                  const Icon = stat.icon
                  return (
                    <motion.div
                      key={i}
                      custom={i}
                      initial="hidden"
                      whileInView="visible"
                      viewport={{ once: true }}
                      variants={staggerVariants}
                      whileHover={{ scale: 1.05, y: -4 }}
                      className="glass-effect rounded-xl px-4 py-3 transition-all duration-300 hover:border-purple-500/30 hover:shadow-glow-sm"
                    >
                      <div className="flex items-center gap-3">
                        <Icon className={`w-5 h-5 ${stat.color}`} />
                        <div>
                          <p className="text-xs text-white/40">{stat.label}</p>
                          <p className={`font-bold text-lg text-white ${stat.urgent ? 'animate-countdown-urgent text-red-400' : ''}`}>
                            {stat.value}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )
                })}
              </div>

              <EnhancedButton
                onClick={() => router.push('/game/daily')}
                variant="primary"
                size="lg"
                icon={<Zap className="w-5 h-5" />}
              >
                {t('home.dailyChallenge.play') || 'Meydan Okumaya Katıl'}
              </EnhancedButton>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

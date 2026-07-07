'use client'

import { useState, useEffect, useMemo, useRef } from 'react'
import { motion, useMotionValue, useSpring, useTransform, animate, useInView } from 'framer-motion'
import { useLanguage } from '@/contexts/language-context'
import { Users, Gamepad2, TrendingUp, Award } from 'lucide-react'
import api from '@/lib/api'

interface GlobalStats {
  totalUsers: number
  totalGames: number
  activeGames: number
  onlineUsers: number
}

function FloatingOrb({ index }: { index: number }) {
  const size = useMemo(() => 120 + Math.random() * 280, [])
  const x = useMemo(() => Math.random() * 100, [])
  const y = useMemo(() => Math.random() * 100, [])
  const duration = useMemo(() => 7 + Math.random() * 8, [])
  const colors = [
    'rgba(139, 92, 246, 0.06)',
    'rgba(236, 72, 153, 0.05)',
    'rgba(245, 158, 11, 0.04)',
    'rgba(16, 185, 129, 0.04)',
  ]

  return (
    <motion.div
      className="absolute rounded-full blur-3xl pointer-events-none"
      style={{
        width: size,
        height: size,
        left: `${x}%`,
        top: `${y}%`,
        background: colors[index % colors.length],
      }}
      animate={{
        x: [0, 25, -15, 0],
        y: [0, -15, 25, 0],
        scale: [1, 1.08, 0.92, 1],
        opacity: [0.3, 0.7, 0.3, 0.5],
      }}
      transition={{
        duration,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    />
  )
}

function AnimatedCounter({ value, duration = 2 }: { value: number; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  const motionValue = useMotionValue(0)
  const springValue = useSpring(motionValue, { damping: 25, stiffness: 80 })
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    const unsubscribe = springValue.on('change', (latest: number) => {
      setDisplay(Math.round(latest))
    })
    return unsubscribe
  }, [springValue])

  useEffect(() => {
    if (!inView) return
    motionValue.set(0)
    const controls = animate(motionValue, value, { duration, ease: 'easeOut' })
    return controls.stop
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, value, duration])

  return <span ref={ref}>{display.toLocaleString()}</span>
}

const staggerVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.12, duration: 0.6, ease: 'easeOut' },
  }),
}

export function Statistics() {
  const { t } = useLanguage()
  const [stats, setStats] = useState<GlobalStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/statistics/global')
        setStats(response.data)
      } catch {
        setStats(null)
      } finally {
        setLoading(false)
      }
    }
    fetchStats()
  }, [])

  const statItems = [
    { icon: Users, value: stats?.onlineUsers ?? 0, label: 'Çevrimiçi Oyuncu', color: 'from-blue-500 to-cyan-500' },
    { icon: Gamepad2, value: stats?.activeGames ?? 0, label: 'Aktif Oda', color: 'from-purple-500 to-pink-500' },
    { icon: TrendingUp, value: stats?.totalGames ?? 0, label: 'Oynanan Oyun', color: 'from-green-500 to-emerald-500' },
    { icon: Award, value: stats?.totalUsers ?? 0, label: 'Toplam Kullanıcı', color: 'from-yellow-500 to-orange-500' },
  ]

  return (
    <div className="container-custom py-16 relative">
      <motion.div
        initial={{ opacity: 0, y: 60 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-100px' }}
        transition={{ duration: 0.6 }}
      >
        <h2 className="text-h3 gradient-text text-center mb-10">
          {t('home.statistics.title') || 'Küresel İstatistikler'}
        </h2>

        <div className="relative">
          {/* Floating orbs */}
          <div className="absolute inset-0 pointer-events-none">
            <FloatingOrb index={0} />
            <FloatingOrb index={1} />
            <FloatingOrb index={2} />
            <FloatingOrb index={3} />
          </div>

          <div className="relative grid grid-cols-2 md:grid-cols-4 gap-6">
            {statItems.map((stat, index) => {
              const Icon = stat.icon
              return (
                <motion.div
                  key={index}
                  custom={index}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={staggerVariants}
                  whileHover={{ scale: 1.05, y: -6 }}
                  className="glass-card-heavy rounded-2xl p-6 text-center relative overflow-hidden group"
                >
                  {/* Hover glow */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-0 group-hover:opacity-10 transition-all duration-500`} />
                  <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 shadow-[inset_0_0_30px_rgba(139,92,246,0.1)]" />

                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center mx-auto mb-4 shadow-lg group-hover:shadow-glow-sm transition-all`}>
                    <Icon className="w-7 h-7 text-white" />
                  </div>

                  <p className="text-3xl font-bold text-white mb-1">
                    {loading ? (
                      <span className="skeleton inline-block w-20 h-8 rounded-lg" />
                    ) : (
                      <AnimatedCounter value={stat.value} duration={2} />
                    )}
                  </p>
                  <p className="text-sm text-white/50">{stat.label}</p>
                </motion.div>
              )
            })}
          </div>
        </div>
      </motion.div>
    </div>
  )
}

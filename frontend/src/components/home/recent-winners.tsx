'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useLanguage } from '@/contexts/language-context'
import { Trophy, Medal, TrendingUp, Crown, Sparkles } from 'lucide-react'
import api from '@/lib/api'

interface LeaderboardEntry {
  rank: number
  user: { id: string; username: string; avatar?: string }
  score: number
  wins: number
}

const staggerVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.5, ease: 'easeOut' },
  }),
}

export function RecentWinners() {
  const { t } = useLanguage()
  const [leaders, setLeaders] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchLeaders = async () => {
      try {
        const response = await api.get('/leaderboards/top?count=5')
        const data = response.data.data || response.data || []
        setLeaders(Array.isArray(data) ? data.slice(0, 5) : [])
      } catch {
        setLeaders([])
      } finally {
        setLoading(false)
      }
    }
    fetchLeaders()
  }, [])

  if (loading) {
    return (
      <div className="container-custom py-16">
        <div className="flex items-center justify-center gap-3 mb-8">
          <Trophy className="w-6 h-6 text-yellow-500" />
          <h2 className="text-h3 gradient-text">{t('home.winners.title') || 'Liderler'}</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="glass-card-heavy rounded-2xl p-6">
              <div className="skeleton w-12 h-12 rounded-full mx-auto mb-3" />
              <div className="skeleton h-4 w-24 mx-auto mb-2" />
              <div className="skeleton h-3 w-16 mx-auto" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (leaders.length === 0) return null

  return (
    <div className="container-custom py-16">
      <motion.div
        initial={{ opacity: 0, y: 60 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-100px' }}
        transition={{ duration: 0.6 }}
      >
        <div className="flex items-center justify-center gap-3 mb-8">
          <Trophy className="w-6 h-6 text-yellow-500" />
          <h2 className="text-h3 gradient-text">{t('home.winners.title') || 'Liderler'}</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {leaders.map((entry, index) => (
            <motion.div
              key={entry.user.id}
              custom={index}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={staggerVariants}
              whileHover={{ scale: 1.05, y: -6 }}
              className={`glass-card-heavy rounded-2xl p-6 text-center relative overflow-hidden group ${
                index === 0 ? 'border-yellow-500/30 shadow-glow-gold' :
                index === 1 ? 'border-gray-400/20' :
                index === 2 ? 'border-orange-500/20' : ''
              }`}
            >
              {/* Background glow */}
              <div className={`absolute inset-0 ${
                index === 0 ? 'bg-gradient-to-br from-yellow-500/10 to-orange-500/5' :
                index === 1 ? 'bg-gradient-to-br from-gray-400/5 to-blue-500/5' :
                index === 2 ? 'bg-gradient-to-br from-orange-500/8 to-red-500/5' :
                'bg-gradient-to-br from-purple-500/5 to-pink-500/3'
              } opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />

              {/* Crown for #1 */}
              {index === 0 && (
                <motion.div
                  className="absolute -top-3 left-1/2 -translate-x-1/2"
                  animate={{ y: [0, -3, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <Crown className="w-5 h-5 text-yellow-400" />
                </motion.div>
              )}

              {/* Medal */}
              <div className="relative">
                {index === 0 && (
                  <motion.div
                    className="absolute -inset-4 rounded-full bg-yellow-500/20 blur-xl"
                    animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                  />
                )}
                <Medal className={`w-8 h-8 mx-auto mb-3 relative ${
                  index === 0 ? 'text-yellow-400 animate-victory-pulse' :
                  index === 1 ? 'text-gray-300' :
                  index === 2 ? 'text-orange-400' : 'text-white/20'
                }`} />
              </div>

              {/* Avatar */}
              <div className={`w-14 h-14 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center mx-auto mb-3 text-white font-bold text-xl shadow-lg ring-2 ${
                index === 0 ? 'ring-yellow-500/50 ring-offset-2 ring-offset-bg-primary' :
                index === 1 ? 'ring-gray-400/30 ring-offset-2 ring-offset-bg-primary' :
                index === 2 ? 'ring-orange-500/30 ring-offset-2 ring-offset-bg-primary' :
                'ring-transparent'
              }`}>
                {(entry.user.avatar || entry.user.username.charAt(0)).toUpperCase()}
              </div>

              <p className="font-semibold text-white mb-1 truncate">{entry.user.username}</p>
              <div className="flex items-center justify-center gap-2 text-sm">
                <TrendingUp className={`w-4 h-4 ${index === 0 ? 'text-yellow-400' : 'text-green-400'}`} />
                <span className={`font-bold ${index === 0 ? 'text-yellow-400' : 'text-green-400'}`}>
                  {(entry.score ?? 0).toLocaleString()}
                </span>
              </div>
              <p className="text-xs text-white/40 mt-1">{entry.wins ?? 0} galibiyet</p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}

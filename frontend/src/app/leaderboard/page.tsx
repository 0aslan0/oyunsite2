'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { motion } from 'framer-motion'
import { PremiumNavbar } from '@/components/navigation/premium-navbar'
import { useLanguage } from '@/contexts/language-context'
import { useAuthStore } from '@/store/auth-store'
import { Trophy, Crown, Medal, TrendingUp, Target, Gamepad2, Sparkles, Search } from 'lucide-react'
import api from '@/lib/api'

interface LeaderEntry {
  rank: number
  user: { id: string; username: string; avatar?: string }
  score: number
  wins: number
  gamesPlayed?: number
  accuracy?: number
}

const periods = ['7d', '30d', 'all'] as const
type Period = (typeof periods)[number]

const periodI18nKey: Record<Period, string> = { '7d': 'period7d', '30d': 'period30d', 'all': 'periodAll' }

const stagger = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.05 } },
}
const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) return <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center shadow-glow-gold"><Crown className="w-5 h-5 text-white" /></div>
  if (rank === 2) return <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gray-300 to-gray-400 flex items-center justify-center shadow-lg"><Medal className="w-5 h-5 text-gray-700" /></div>
  if (rank === 3) return <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-600 to-amber-700 flex items-center justify-center shadow-lg"><Medal className="w-5 h-5 text-amber-200" /></div>
  return <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center font-bold text-text-tertiary">#{rank}</div>
}

export default function LeaderboardPage() {
  const { t } = useLanguage()
  const currentUserId = useAuthStore((s) => s.user?.id)
  const [leaders, setLeaders] = useState<LeaderEntry[]>([])
  const [period, setPeriod] = useState<Period>('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const fetchedRef = useRef('')

  const fetchLeaders = useCallback(async (p: Period) => {
    setLoading(true)
    setError(false)
    try {
      const limit = p === '7d' ? 20 : p === '30d' ? 30 : 50
      const res = await api.get(`/leaderboards/top?count=${limit}`)
      const data = res.data.data || res.data || []
      setLeaders(Array.isArray(data) ? data : [])
      fetchedRef.current = p
    } catch {
      setError(true)
      setLeaders([])
    }
    setLoading(false)
  }, [])

  useEffect(() => { fetchLeaders(period) }, [period, fetchLeaders])

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#05050A] via-[#0A0A1A] to-[#0F0A1A]">
      <PremiumNavbar />
      <div className="max-w-5xl mx-auto px-4 pt-24 pb-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <motion.div
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
            className="w-16 h-16 rounded-2xl bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center mx-auto mb-4 shadow-glow-gold"
          >
            <Trophy className="w-8 h-8 text-white" />
          </motion.div>
          <h1 className="text-3xl font-bold gradient-text mb-2">{t('leaderboard.title')}</h1>
          <p className="text-text-tertiary">{t('leaderboard.subtitle')}</p>
        </motion.div>

        {/* Period Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="flex justify-center gap-2 mb-8"
        >
          {periods.map((p) => (
            <button key={p}
              onClick={() => setPeriod(p)}
              className={`px-5 py-2 rounded-xl text-sm font-medium transition-all ${
                period === p
                  ? 'bg-purple-600 text-white shadow-glow-sm'
                  : 'bg-white/5 text-text-tertiary hover:bg-white/10 border border-white/5'
              }`}
            >
              {t(`leaderboard.${periodI18nKey[p]}`)}
            </button>
          ))}
        </motion.div>

        {/* Loading */}
        {loading && (
          <div className="space-y-3">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="glass-card-heavy rounded-2xl p-5 border border-white/5">
                <div className="flex items-center gap-4">
                  <div className="skeleton w-10 h-10 rounded-xl" />
                  <div className="skeleton w-10 h-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <div className="skeleton h-5 w-32 rounded-lg" />
                    <div className="skeleton h-3 w-48 rounded-lg" />
                  </div>
                  <div className="skeleton h-6 w-16 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card-heavy rounded-3xl p-10 text-center border border-white/5"
          >
            <Search className="w-14 h-14 text-text-tertiary mx-auto mb-4" />
            <p className="text-text-tertiary mb-4">Sıralama verileri yüklenemedi</p>
            <button onClick={() => fetchLeaders(period)}
              className="btn-base px-6 py-2.5"
            >
              Tekrar Dene
            </button>
          </motion.div>
        )}

        {/* Empty */}
        {!loading && !error && leaders.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card-heavy rounded-3xl p-10 text-center border border-white/5"
          >
            <Gamepad2 className="w-14 h-14 text-text-tertiary mx-auto mb-4" />
            <p className="text-text-tertiary">{t('leaderboard.noData')}</p>
          </motion.div>
        )}

        {/* Leaderboard List */}
        {!loading && !error && leaders.length > 0 && (
          <motion.div variants={stagger} initial="hidden" animate="visible" className="space-y-2">
            {/* Top 3 Podium */}
            {leaders.slice(0, 3).length > 0 && (
              <motion.div variants={fadeUp} className="grid grid-cols-3 gap-3 mb-6">
                {leaders.slice(0, 3).map((entry, i) => {
                  const isFirst = i === 0
                  return (
                    <div key={entry.user.id}
                      className={`glass-card-heavy rounded-2xl p-5 text-center border relative overflow-hidden ${
                        isFirst ? 'border-yellow-500/30 shadow-glow-gold' : 'border-white/5'
                      }`}
                    >
                      <div className={`absolute inset-0 bg-gradient-to-br ${
                        isFirst ? 'from-yellow-500/10 to-orange-500/5' : 'from-purple-600/5 to-pink-600/5'
                      }`} />
                      <div className="relative z-10">
                        <div className="flex justify-center mb-2">
                          <div className={`w-14 h-14 rounded-full bg-gradient-to-br ${
                            isFirst ? 'from-yellow-400 to-orange-500' : i === 1 ? 'from-gray-300 to-gray-400' : 'from-amber-600 to-amber-700'
                          } flex items-center justify-center text-xl font-bold text-white shadow-lg`}>
                            {entry.user.username.charAt(0).toUpperCase()}
                          </div>
                        </div>
                        <p className="font-semibold text-white text-sm truncate">{entry.user.username}</p>
                        <p className="text-lg font-bold gradient-text mt-1">{entry.score.toLocaleString()}</p>
                        <p className="text-xs text-text-tertiary">{entry.wins} galibiyet</p>
                      </div>
                    </div>
                  )
                })}
              </motion.div>
            )}

            {/* Rest of the list (4+) */}
            {leaders.slice(3).map((entry, i) => {
              const isCurrentUser = entry.user.id === currentUserId
              return (
                <motion.div key={entry.user.id} variants={fadeUp}
                  className={`rounded-2xl p-4 border transition-all ${
                    isCurrentUser
                      ? 'glass-card-heavy border-purple-500/30 shadow-glow-sm'
                      : 'glass-card-heavy border-white/5'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <RankBadge rank={entry.rank} />
                    <div className="w-11 h-11 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-white font-bold text-lg shrink-0">
                      {entry.user.username.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-white truncate">{entry.user.username}</p>
                        {isCurrentUser && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 shrink-0">
                            {t('leaderboard.you')}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-text-tertiary mt-0.5">
                        <span className="flex items-center gap-1"><Gamepad2 className="w-3 h-3" /> {entry.gamesPlayed ?? '—'}</span>
                        <span className="flex items-center gap-1"><Target className="w-3 h-3" /> {entry.accuracy != null ? `${(entry.accuracy * 100).toFixed(0)}%` : '—'}</span>
                        <span className="flex items-center gap-1"><TrendingUp className="w-3 h-3" /> {entry.wins}W</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-lg font-bold gradient-text">{entry.score.toLocaleString()}</p>
                      <p className="text-xs text-text-tertiary">{t('leaderboard.score')}</p>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </motion.div>
        )}
      </div>
    </div>
  )
}

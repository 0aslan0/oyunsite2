'use client'

import { motion } from 'framer-motion'
import { useLanguage } from '@/contexts/language-context'
import { 
  Trophy, 
  Star, 
  Award, 
  TrendingUp, 
  Calendar, 
  Target, 
  Flame,
  Medal,
  Crown,
  Sparkles,
  Edit,
  Settings,
  Share2
} from 'lucide-react'

interface ProfileData {
  username: string
  avatar: string
  level: number
  xp: number
  country: string
  statistics: {
    gamesPlayed: number
    wins: number
    accuracy: number
  }
  badges: string[]
  achievements: string[]
  matchHistory: any[]
  favoriteCategory: string
}

export function PlayerProfile() {
  const { t } = useLanguage()

  const profile: ProfileData = {
    username: 'PriceMaster',
    avatar: '🏆',
    level: 42,
    xp: 8540,
    country: 'TR',
    statistics: {
      gamesPlayed: 1234,
      wins: 856,
      accuracy: 78.5
    },
    badges: ['Champion', 'Speed Demon', 'Perfect Accuracy'],
    achievements: ['First Win', '100 Games', 'Streak Master'],
    matchHistory: [],
    favoriteCategory: 'Smartphones'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-bg-primary via-bg-secondary to-bg-tertiary p-4 md:p-8">
      <div className="container-custom max-w-6xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-3xl p-8 mb-8"
        >
          <div className="flex flex-col md:flex-row items-center gap-8">
            {/* Avatar */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring' }}
              className="relative"
            >
              <div className="w-32 h-32 rounded-full bg-gradient-to-br from-primary-500 to-pink-500 flex items-center justify-center text-6xl shadow-glow">
                {profile.avatar}
              </div>
              <div className="absolute -bottom-2 -right-2 w-10 h-10 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center shadow-lg">
                <Crown className="w-5 h-5 text-white" />
              </div>
            </motion.div>

            {/* Info */}
            <div className="flex-1 text-center md:text-left">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-h3 gradient-text">{profile.username}</h1>
                <span className="text-2xl">🇹🇷</span>
              </div>
              
              <div className="flex flex-wrap gap-4 justify-center md:justify-start mb-4">
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-yellow-400" />
                  <span className="font-bold">Level {profile.level}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-primary-400" />
                  <span className="font-bold">{profile.xp} XP</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                {profile.badges.map((badge, index) => (
                  <motion.span
                    key={badge}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                    className="badge badge-primary"
                  >
                    {badge}
                  </motion.span>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="btn-outline px-4 py-2 flex items-center gap-2"
              >
                <Edit className="w-4 h-4" />
                {t('profile.editProfile')}
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="btn-outline px-4 py-2 flex items-center gap-2"
              >
                <Share2 className="w-4 h-4" />
                Share
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="btn-outline px-4 py-2"
              >
                <Settings className="w-4 h-4" />
              </motion.button>
            </div>
          </div>

          {/* XP Progress */}
          <div className="mt-6">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-text-tertiary">Level {profile.level}</span>
              <span className="text-text-tertiary">Level {profile.level + 1}</span>
            </div>
            <div className="h-3 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(profile.xp % 100) / 100 * 100}%` }}
                transition={{ duration: 1 }}
                className="h-full bg-gradient-to-r from-primary-500 to-pink-500 rounded-full"
              />
            </div>
            <p className="text-center text-sm text-text-tertiary mt-2">
              {profile.xp % 100} / 100 XP
            </p>
          </div>
        </motion.div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {[
            { icon: Trophy, label: t('profileStatistics.gamesPlayed'), value: profile.statistics.gamesPlayed, color: 'from-blue-500 to-cyan-500' },
            { icon: Flame, label: t('profileStatistics.wins'), value: profile.statistics.wins, color: 'from-orange-500 to-red-500' },
            { icon: Target, label: t('profileStatistics.accuracy'), value: `${profile.statistics.accuracy}%`, color: 'from-green-500 to-emerald-500' },
            { icon: TrendingUp, label: 'Win Rate', value: `${((profile.statistics.wins / profile.statistics.gamesPlayed) * 100).toFixed(1)}%`, color: 'from-purple-500 to-pink-500' },
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.05, y: -4 }}
              className="card-base p-6 text-center cursor-pointer"
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center mx-auto mb-4`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: index * 0.1 + 0.2 }}
                className="text-2xl font-bold gradient-text mb-2"
              >
                {stat.value}
              </motion.div>
              <p className="text-sm text-text-tertiary">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Achievements */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-3xl p-8 mb-8"
        >
          <h2 className="text-h3 gradient-text mb-6 flex items-center gap-3">
            <Award className="w-6 h-6" />
            {t('profile.achievements')}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {profile.achievements.map((achievement, index) => (
              <motion.div
                key={achievement}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.05 }}
                className="p-4 rounded-xl bg-white/5 border border-white/10 hover:border-primary-500/30 transition-all cursor-pointer"
              >
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center mx-auto mb-3">
                  <Medal className="w-6 h-6 text-white" />
                </div>
                <p className="text-sm font-medium text-center">{achievement}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Match History */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-3xl p-8"
        >
          <h2 className="text-h3 gradient-text mb-6 flex items-center gap-3">
            <Calendar className="w-6 h-6" />
            {t('profile.matchHistory')}
          </h2>
          <div className="space-y-3">
            {[1, 2, 3].map((_, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
              >
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-pink-500 flex items-center justify-center text-white font-bold">
                  {index + 1}
                </div>
                <div className="flex-1">
                  <p className="font-medium">Room #{Math.floor(Math.random() * 10000)}</p>
                  <p className="text-sm text-text-tertiary">{index === 0 ? 'Winner' : '2nd Place'} • 5 rounds</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-green-400">+{Math.floor(Math.random() * 500 + 100)} XP</p>
                  <p className="text-sm text-text-tertiary">2 hours ago</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
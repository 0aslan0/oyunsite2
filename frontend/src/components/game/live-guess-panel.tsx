'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useLanguage } from '@/contexts/language-context'
import { User, Clock, Send, Loader2 } from 'lucide-react'

interface Player {
  id: string
  username: string
  avatar: string
  isReady: boolean
  hasGuessed: boolean
  guess?: number
}

interface LiveGuessPanelProps {
  players: Player[]
  timeLeft: number
  isRevealed: boolean
}

export function LiveGuessPanel({ players, timeLeft, isRevealed }: LiveGuessPanelProps) {
  const { t } = useLanguage()

  return (
    <div className="glass-card rounded-2xl p-6 h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold">Players</h3>
        <div className="flex items-center gap-2 text-sm text-text-tertiary">
          <Clock className="w-4 h-4" />
          <span>{timeLeft}s</span>
        </div>
      </div>

      {/* Players List */}
      <div className="space-y-3">
        <AnimatePresence mode="popLayout">
          {players.map((player, index) => (
            <motion.div
              key={player.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ delay: index * 0.05 }}
              className={`flex items-center gap-3 p-3 rounded-xl transition-all ${
                isRevealed && player.hasGuessed
                  ? 'bg-gradient-to-r from-primary-500/20 to-pink-500/20 border border-primary-500/30'
                  : 'bg-white/5'
              }`}
            >
              {/* Avatar */}
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-pink-500 flex items-center justify-center text-white font-bold">
                  {player.avatar}
                </div>
                <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-bg-card ${
                  player.isReady ? 'bg-green-500' : 'bg-yellow-500'
                }`} />
              </div>

              {/* Username */}
              <div className="flex-1">
                <p className="font-medium">{player.username}</p>
                <p className="text-xs text-text-tertiary">
                  {player.hasGuessed ? (isRevealed ? 'Guessed' : 'Ready') : 'Thinking...'}
                </p>
              </div>

              {/* Status */}
              <div className="flex items-center gap-2">
                {player.hasGuessed ? (
                  isRevealed ? (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="text-right"
                    >
                      <p className="text-lg font-bold text-primary-400">${player.guess}</p>
                      <p className="text-xs text-text-tertiary">Guess</p>
                    </motion.div>
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-primary-500/20 flex items-center justify-center">
                      <Loader2 className="w-4 h-4 text-primary-400 animate-spin" />
                    </div>
                  )
                ) : (
                  <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                    <Clock className="w-4 h-4 text-text-tertiary" />
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  )
}
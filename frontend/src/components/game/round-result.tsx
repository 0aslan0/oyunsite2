'use client'

import { useState, useEffect, useMemo, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAudioContext } from '@/contexts/audio-context'
import { useAuthStore } from '@/store/auth-store'
import { Trophy } from 'lucide-react'

interface Product {
  id: string
  name: string
  brand: string
  category: string
  price: number
  description: string
  imageUrl: string
}

interface Player {
  id: string
  username: string
  avatar: string
  isReady: boolean
  hasGuessed: boolean
  guess?: number
}

interface RoundResultProps {
  product: Product
  players: Player[]
}

function ConfettiParticle({ index }: { index: number }) {
  const colors = ['#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#ef4444']
  const color = colors[index % colors.length]
  const left = Math.random() * 100
  const delay = Math.random() * 0.5
  const duration = 1.5 + Math.random() * 1

  return (
    <motion.div
      className="absolute w-2 h-2 rounded-full"
      style={{ left: `${left}%`, backgroundColor: color, top: -10 }}
      initial={{ y: -10, rotate: 0, opacity: 1 }}
      animate={{
        y: 800,
        rotate: 720,
        opacity: 0
      }}
      transition={{ duration, delay, ease: 'easeIn' }}
    />
  )
}

function PointsPopup({ points, index }: { points: number; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.5 }}
      animate={{ opacity: 1, y: -20, scale: 1.2 }}
      exit={{ opacity: 0, y: -40, scale: 0.8 }}
      transition={{ delay: 0.8 + index * 0.1, duration: 0.5 }}
      className="absolute -top-2 -right-2 bg-gradient-to-br from-green-500 to-emerald-500 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow-glow-green"
    >
      +{points}
    </motion.div>
  )
}

export function RoundResult({ product, players }: RoundResultProps) {
  const { playSound } = useAudioContext()
  const currentUserId = useAuthStore((s) => s.user?.id)
  const soundPlayedRef = useRef(false)
  const [showConfetti, setShowConfetti] = useState(false)

  const results = useMemo(() =>
    players
      .filter(p => p.hasGuessed && p.guess !== undefined)
      .map(player => ({
        ...player,
        difference: Math.abs(player.guess! - product.price),
        accuracy: Math.max(0, 100 - (Math.abs(player.guess! - product.price) / product.price) * 100),
        points: Math.round(Math.max(0, 1000 - (Math.abs(player.guess! - product.price) / product.price) * 1000))
      }))
      .sort((a, b) => a.difference - b.difference),
    [players, product.price]
  )

  useEffect(() => {
    setShowConfetti(true)
  }, [])

  useEffect(() => {
    if (soundPlayedRef.current) return
    const hasCurrentPlayer = players.some(p => p.id === currentUserId && p.hasGuessed)
    if (!hasCurrentPlayer) return
    soundPlayedRef.current = true
    const currentGuess = players.find(p => p.id === currentUserId)?.guess
    if (currentGuess !== undefined) {
      const diff = Math.abs(currentGuess - product.price)
      const isCorrect = diff < product.price * 0.1
      if (isCorrect) {
        playSound('correct')
        const isWinner = results.length > 0 && results[0].id === currentUserId
        if (isWinner) setTimeout(() => playSound('victory'), 500)
      } else {
        playSound('wrong')
      }
    }
  }, [results, players, currentUserId, product.price, playSound])

  const winner = results[0]
  const isCorrect = winner && winner.difference < product.price * 0.1

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/85 backdrop-blur-xl flex items-center justify-center z-50 p-4"
    >
      {/* Confetti */}
      {showConfetti && isCorrect && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {Array.from({ length: 30 }).map((_, i) => (
            <ConfettiParticle key={i} index={i} />
          ))}
        </div>
      )}

      <motion.div
        initial={{ scale: 0.85, y: 30, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.85, y: 30, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 25 }}
        className="glass-card-heavy rounded-3xl p-6 md:p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto relative"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="w-20 h-20 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center mx-auto mb-4 shadow-glow-gold"
          >
            <Trophy className="w-10 h-10 text-white" />
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-h3 gradient-text mb-2"
          >
            Tur Sonuçları
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.35 }}
            className="text-text-tertiary text-sm"
          >
            {product.name}
          </motion.p>
        </div>

        {/* Real Price Reveal */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-card-gold rounded-2xl p-6 md:p-8 mb-8 text-center relative overflow-hidden"
        >
          <motion.div
            className="absolute inset-0 bg-gradient-to-br from-yellow-500/5 to-orange-500/5"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
          <p className="text-text-tertiary mb-2 relative z-10">Gerçek Fiyat</p>
          <motion.p
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.6, type: 'spring', stiffness: 150 }}
            className="text-5xl md:text-6xl font-bold text-gradient-gold relative z-10"
          >
            ${product.price.toLocaleString()}
          </motion.p>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: '100%' }}
            transition={{ delay: 0.8, duration: 0.8 }}
            className="h-0.5 bg-gradient-to-r from-yellow-500/50 via-orange-500/50 to-yellow-500/50 mt-4 relative z-10"
          />
        </motion.div>

        {/* Results Leaderboard */}
        <div className="space-y-2 mb-8">
          <AnimatePresence>
            {results.map((result, index) => (
              <motion.div
                key={result.id}
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 + index * 0.12, type: 'spring', stiffness: 200 }}
                className={`relative rounded-2xl p-4 transition-all ${
                  index === 0
                    ? 'bg-gradient-to-r from-yellow-500/15 to-orange-500/10 border border-yellow-500/30 shadow-glow-gold'
                    : 'bg-white/[0.03] border border-white/5'
                }`}
              >
                <div className="flex items-center gap-4">
                  {/* Rank */}
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.7 + index * 0.12, type: 'spring' }}
                    className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg"
                  >
                    {index === 0 ? (
                      <span className="text-2xl">👑</span>
                    ) : index === 1 ? (
                      <span className="text-2xl">🥈</span>
                    ) : index === 2 ? (
                      <span className="text-2xl">🥉</span>
                    ) : (
                      <span className="text-text-tertiary">#{index + 1}</span>
                    )}
                  </motion.div>

                  {/* Avatar */}
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg ${
                    index === 0
                      ? 'bg-gradient-to-br from-yellow-500 to-orange-500'
                      : 'bg-gradient-to-br from-purple-600 to-pink-600'
                  }`}>
                    {result.username.charAt(0).toUpperCase()}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{result.username}</p>
                    <p className="text-sm text-text-tertiary">
                      Tahmin: <span className="text-white font-medium">${result.guess?.toLocaleString()}</span>
                    </p>
                  </div>

                  {/* Stats */}
                  <div className="hidden sm:flex items-center gap-6">
                    <div className="text-right">
                      <p className="text-xs text-text-tertiary">Fark</p>
                      <p className={`font-bold text-sm ${result.difference < product.price * 0.1 ? 'text-green-400' : 'text-red-400'}`}>
                        ${result.difference.toLocaleString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-text-tertiary">Doğruluk</p>
                      <p className="font-bold text-sm text-purple-400">{result.accuracy.toFixed(0)}%</p>
                    </div>
                  </div>

                  {/* Points */}
                  <div className="relative">
                    <div className="text-right">
                      <p className="text-xs text-text-tertiary">Puan</p>
                      <p className="font-bold text-green-400">+{result.points}</p>
                    </div>
                    <PointsPopup points={result.points} index={index} />
                  </div>
                </div>

                {/* Desktop accuracy bar */}
                {index === 0 && (
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${result.accuracy}%` }}
                    transition={{ delay: 1.2, duration: 0.8 }}
                    className="h-1 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full mt-3"
                  />
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Winner Highlight */}
        {winner && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2 }}
            className="glass-card-accent rounded-2xl p-6 mb-8"
          >
            <div className="flex items-center gap-4">
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-16 h-16 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center text-2xl shadow-glow-gold"
              >
                👑
              </motion.div>
              <div className="flex-1">
                <p className="text-xs text-text-tertiary uppercase tracking-wider mb-1">Tur Galibi</p>
                <p className="text-xl font-bold gradient-text">{winner.username}</p>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs text-text-tertiary">
                    🎯 {winner.accuracy.toFixed(0)}% doğruluk
                  </span>
                  <span className="text-xs text-text-tertiary">
                    💰 ${winner.difference.toLocaleString()} fark
                  </span>
                </div>
              </div>
              <div className="text-right">
                <motion.p
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 1.5, type: 'spring' }}
                  className="text-3xl font-bold text-green-400"
                >
                  +{winner.points}
                </motion.p>
                <p className="text-xs text-text-tertiary">puan</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Auto-advancing to next round... */}
      </motion.div>
    </motion.div>
  )
}

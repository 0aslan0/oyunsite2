'use client'

import { useState, useEffect, useMemo, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useLanguage } from '@/contexts/language-context'
import { useAudioContext } from '@/contexts/audio-context'
import { LiveGuessPanel } from './live-guess-panel'
import { RoundResult } from './round-result'
import { Send, DollarSign, TrendingUp, Target } from 'lucide-react'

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

interface GameRoundProps {
  product: Product
  players: Player[]
  roundNumber: number
  totalRounds: number
  timeLimit: number
  onGuess: (guess: number) => void
}

function CircularCountdown({ timeLeft, total }: { timeLeft: number; total: number }) {
  const progress = timeLeft / total
  const isUrgent = timeLeft <= 5
  const circumference = 2 * Math.PI * 54
  const offset = circumference * (1 - progress)

  return (
    <div className={`relative w-20 h-20 ${isUrgent ? 'animate-countdown-urgent' : ''}`}>
      <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="54" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="6" />
        <circle
          cx="60" cy="60" r="54"
          fill="none"
          stroke={isUrgent ? '#ef4444' : '#8b5cf6'}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-1000 ease-linear"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className={`text-2xl font-bold ${isUrgent ? 'text-red-400' : 'text-purple-400'}`}>
          {timeLeft}
        </span>
      </div>
    </div>
  )
}

function PriceRangeBar({ guess }: { guess: string }) {
  const val = parseFloat(guess) || 0
  const maxPrice = 100000
  const pct = Math.min((val / maxPrice) * 100, 100)

  return (
    <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
      <motion.div
        className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
      />
    </div>
  )
}

export function GameRound({
  product,
  players,
  roundNumber,
  totalRounds,
  timeLimit,
  onGuess
}: GameRoundProps) {
  const { t } = useLanguage()
  const { playSound } = useAudioContext()
  const playCountdownRef = useRef<number | null>(null)
  const [timeLeft, setTimeLeft] = useState(timeLimit)
  const [guess, setGuess] = useState('')
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [isRevealed, setIsRevealed] = useState(false)
  const [showResults, setShowResults] = useState(false)
  const roundStartedRef = useRef(false)

  useEffect(() => {
    if (!roundStartedRef.current) {
      roundStartedRef.current = true
      playSound('roundStart')
    }
  }, [playSound])

  useEffect(() => {
    if (timeLeft > 5 && timeLeft <= 8 && playCountdownRef.current !== timeLeft) {
      playCountdownRef.current = timeLeft
      playSound('countdown')
    }
    if (timeLeft > 0 && !hasSubmitted && !isRevealed) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000)
      return () => clearTimeout(timer)
    } else if (timeLeft === 0 && !isRevealed) {
      playSound('roundEnd')
      setIsRevealed(true)
      setTimeout(() => setShowResults(true), 2000)
    }
  }, [timeLeft, hasSubmitted, isRevealed, playSound])

  const handleSubmit = () => {
    if (guess && !hasSubmitted) {
      playSound('click')
      onGuess(parseFloat(guess))
      setHasSubmitted(true)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && guess && !hasSubmitted) {
      handleSubmit()
    }
  }

  const hasAnyoneGuessed = players.some(p => p.hasGuessed)
  const guessedCount = players.filter(p => p.hasGuessed).length

  const quickAmounts = useMemo(() => {
    const base = [10, 50, 100, 500, 1000, 5000]
    return base
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-bg-primary via-bg-secondary to-bg-tertiary p-4 md:p-8">
      <div className="container-custom max-w-7xl mx-auto">
        {/* Header with Round Progress */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="glass-card px-4 py-2 rounded-xl">
              <span className="text-sm text-text-tertiary">Round</span>
              <div className="flex items-center gap-1">
                <span className="text-xl font-bold gradient-text">{roundNumber + 1}</span>
                <span className="text-text-tertiary">/ {totalRounds}</span>
              </div>
            </div>
            <div className="hidden sm:block w-40">
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${((roundNumber + 1) / totalRounds) * 100}%` }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                />
              </div>
            </div>
          </div>
          <CircularCountdown timeLeft={timeLeft} total={timeLimit} />
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Product Display */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 100, damping: 20 }}
              className="glass-card-heavy rounded-3xl overflow-hidden"
            >
              {/* Product Image */}
              <div className="relative aspect-video bg-gradient-to-br from-purple-900/40 via-pink-900/20 to-bg-primary flex items-center justify-center overflow-hidden group">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(139,92,246,0.15),transparent_70%)]" />
                {product.imageUrl ? (
                  <motion.img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-full object-contain p-8 md:p-12 relative z-10 group-hover:scale-105 transition-transform duration-700"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none'
                      const parent = (e.target as HTMLImageElement).parentElement
                      if (parent) {
                        const fallback = document.createElement('span')
                        fallback.className = 'text-8xl relative z-10'
                        fallback.textContent = '\u{1F4E6}'
                        parent.appendChild(fallback)
                      }
                    }}
                  />
                ) : (
                  <span className="text-8xl relative z-10">📦</span>
                )}
                {/* Category Badge Overlay */}
                <div className="absolute top-4 left-4 z-20">
                  <span className="badge badge-primary backdrop-blur-md">{product.category}</span>
                </div>
                <div className="absolute top-4 right-4 z-20">
                  <span className="badge badge-gold backdrop-blur-md">{product.brand}</span>
                </div>
              </div>

              {/* Product Info */}
              <div className="p-6 md:p-8">
                <motion.h2
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-2xl md:text-3xl font-bold mb-3"
                >
                  {product.name}
                </motion.h2>
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="text-text-secondary leading-relaxed"
                >
                  {product.description}
                </motion.p>

                {/* Guess Input */}
                {!hasSubmitted && !isRevealed && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="mt-8"
                  >
                    <label className="block text-sm font-medium text-text-tertiary mb-3 flex items-center gap-2">
                      <Target className="w-4 h-4" />
                      Fiyat Tahminin
                    </label>
                    <div className="relative">
                      <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-purple-400" />
                      <input
                        type="number"
                        value={guess}
                        onChange={(e) => setGuess(e.target.value)}
                        onKeyDown={handleKeyPress}
                        placeholder="0.00"
                        className="input-base pl-12 pr-24 text-2xl md:text-3xl font-bold h-16 w-full"
                        disabled={hasSubmitted}
                        autoFocus
                      />
                      <motion.button
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={handleSubmit}
                        disabled={!guess || hasSubmitted}
                        className="absolute right-2 top-1/2 -translate-y-1/2 btn-base px-6 py-2 flex items-center gap-2"
                      >
                        <Send className="w-4 h-4" />
                        <span className="hidden sm:inline">Tahmin Et</span>
                      </motion.button>
                    </div>

                    {/* Price range visual */}
                    <div className="mt-4">
                      <PriceRangeBar guess={guess} />
                      <div className="flex justify-between mt-1 text-xs text-text-tertiary">
                        <span>$0</span>
                        <span className="text-purple-400 font-medium">{guess ? `$${(parseFloat(guess) || 0).toLocaleString()}` : ''}</span>
                        <span>$100K+</span>
                      </div>
                    </div>

                    {/* Quick amount buttons */}
                    <div className="flex flex-wrap gap-2 mt-4">
                      {quickAmounts.map((amt) => (
                        <motion.button
                          key={amt}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setGuess(amt.toString())}
                          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                            guess === amt.toString()
                              ? 'bg-purple-500/30 text-purple-300 border border-purple-500/50'
                              : 'bg-white/5 text-text-tertiary border border-white/10 hover:border-purple-500/30'
                          }`}
                        >
                          ${amt.toLocaleString()}
                        </motion.button>
                      ))}
                    </div>
                  </motion.div>
                )}

                {/* Submitted State */}
                {hasSubmitted && !isRevealed && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                    className="mt-8 text-center py-8"
                  >
                    <motion.div
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      className="w-20 h-20 rounded-full bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center mx-auto mb-4 shadow-glow-green"
                    >
                      <TrendingUp className="w-10 h-10 text-white" />
                    </motion.div>
                    <p className="text-xl font-bold text-green-400 mb-2">Tahminin Gönderildi!</p>
                    <p className="text-text-tertiary">
                      {guessedCount}/{players.length} oyuncu tahmin yaptı
                    </p>

                    {/* Waiting players bar */}
                    <div className="max-w-xs mx-auto mt-6">
                      <div className="flex -space-x-2 justify-center">
                        {players.map((p, i) => (
                          <motion.div
                            key={p.id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.05 }}
                            className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold border-2 ${
                              p.hasGuessed
                                ? 'bg-green-500/30 border-green-500 text-green-400'
                                : 'bg-white/10 border-white/20 text-text-tertiary animate-pulse'
                            }`}
                          >
                            {p.username.charAt(0).toUpperCase()}
                          </motion.div>
                        ))}
                      </div>
                      <p className="text-xs text-text-tertiary mt-3">
                        {players.length - guessedCount} oyuncu bekleniyor...
                      </p>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </div>

          {/* Live Guess Panel */}
          <div className="lg:col-span-1">
            <LiveGuessPanel
              players={players}
              timeLeft={timeLeft}
              isRevealed={isRevealed}
            />
          </div>
        </div>

        {/* Round Result Overlay */}
        <AnimatePresence>
          {showResults && (
            <RoundResult
              product={product}
              players={players}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

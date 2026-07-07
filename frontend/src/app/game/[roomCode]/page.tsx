'use client'

import { PremiumNavbar } from '@/components/navigation/premium-navbar'
import { GameRound } from '@/components/game/game-round'
import { EnhancedButton } from '@/components/ui/enhanced-button'
import { useLanguage } from '@/contexts/language-context'
import { motion } from 'framer-motion'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { io, Socket } from 'socket.io-client'
import { useAuthStore } from '@/store/auth-store'
import { 
  Users, 
  Clock, 
  Copy, 
  Share2, 
  X,
  CheckCircle,
  Trophy
} from 'lucide-react'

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
  score: number
}

export default function GamePage({ params }: { params: { roomCode: string } }) {
  const { t } = useLanguage()
  const router = useRouter()
  const user = useAuthStore((state) => state.user)
  const [gameState, setGameState] = useState<'waiting' | 'playing' | 'finished'>('waiting')
  const [players, setPlayers] = useState<Player[]>([])
  const [currentRound, setCurrentRound] = useState(0)
  const [totalRounds] = useState(10)
  const [timeLeft, setTimeLeft] = useState(30)
  const [currentProduct, setCurrentProduct] = useState<Product | null>(null)
  const [socket, setSocket] = useState<Socket | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      router.push('/auth/login')
      return
    }

    // Connect to WebSocket
    const newSocket = io('http://localhost:3001', {
      auth: { token: useAuthStore.getState().accessToken }
    })
    
    setSocket(newSocket)

    newSocket.emit('join-room', { roomCode: params.roomCode, username: user.username })

    newSocket.on('room-players', (roomPlayers: Player[]) => {
      setPlayers(roomPlayers)
      setLoading(false)
    })

    newSocket.on('game-started', (data: { product: Product, round: number }) => {
      setCurrentProduct(data.product)
      setCurrentRound(data.round)
      setGameState('playing')
    })

    newSocket.on('round-timer', (time: number) => {
      setTimeLeft(time)
    })

    newSocket.on('round-result', (data: { winner: string, actualPrice: number }) => {
      // Handle round result
    })

    newSocket.on('game-finished', (data: { winner: string, scores: Player[] }) => {
      setPlayers(data.scores)
      setGameState('finished')
    })

    return () => {
      newSocket.disconnect()
    }
  }, [params.roomCode, user, router])

  const handleStartGame = () => {
    if (socket) {
      socket.emit('start-game', { roomCode: params.roomCode })
    }
  }

  const handleGuess = (guess: number) => {
    if (socket) {
      socket.emit('submit-guess', { roomCode: params.roomCode, guess })
    }
  }

  const handleNextRound = () => {
    if (socket) {
      socket.emit('next-round', { roomCode: params.roomCode })
    }
  }

  const handleLeaveRoom = () => {
    if (socket) {
      socket.emit('leave-room', { roomCode: params.roomCode })
    }
    router.push('/play')
  }

  const handleCopyCode = () => {
    navigator.clipboard.writeText(params.roomCode)
  }

  const handleInviteFriend = () => {
    const inviteLink = `${window.location.origin}/game/${params.roomCode}`
    navigator.clipboard.writeText(inviteLink)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-bg-primary via-bg-secondary to-bg-tertiary">
      <PremiumNavbar />
          
      {loading && (
        <div className="container-custom max-w-4xl pt-24 pb-12">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card rounded-3xl p-12 text-center"
          >
            <div className="w-16 h-16 rounded-full bg-purple-600/20 flex items-center justify-center mx-auto mb-6">
              <div className="spinner" />
            </div>
            <h2 className="text-h3 gradient-text mb-2">Odaya Katılıyor...</h2>
            <p className="text-text-tertiary">Lütfen bekleyin</p>
          </motion.div>
        </div>
      )}

      {gameState === 'waiting' && !loading && (
        <div className="container-custom max-w-4xl pt-24 pb-12">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card rounded-3xl p-8"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-h3 gradient-text mb-2">Oda Bekleniyor</h1>
                <p className="text-text-tertiary">Oda Kodu: {params.roomCode}</p>
              </div>
              <div className="flex gap-3">
                <EnhancedButton
                  onClick={handleCopyCode}
                  variant="outline"
                  size="md"
                >
                  <Copy className="w-4 h-4" />
                  Kodu Kopyala
                </EnhancedButton>
                <EnhancedButton
                  onClick={handleInviteFriend}
                  variant="outline"
                  size="md"
                >
                  <Share2 className="w-4 h-4" />
                  Davet Et
                </EnhancedButton>
              </div>
            </div>

            {/* Players */}
            <div className="mb-8">
              <h3 className="text-h3 gradient-text mb-4">Oyuncular ({players.length}/8)</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {players.map((player, index) => (
                  <motion.div
                    key={player.id}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1, type: 'spring' }}
                    whileHover={{ scale: 1.05, y: -4 }}
                    className="glass-card rounded-xl p-4 flex items-center gap-4 relative overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-purple-600/20 to-pink-600/20 opacity-0 hover:opacity-100 transition-opacity" />
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-white font-bold text-xl shadow-glow-sm relative z-10">
                      {player.username.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 relative z-10">
                      <p className="font-semibold text-white">{player.username}</p>
                      <p className="text-sm text-text-tertiary">
                        {player.isReady ? (
                          <span className="text-green-400 flex items-center gap-1">
                            <CheckCircle className="w-4 h-4" />
                            Hazır
                          </span>
                        ) : (
                          <span className="text-yellow-400">Hazırlanıyor...</span>
                        )}
                      </p>
                    </div>
                    {player.score > 0 && (
                      <div className="absolute top-2 right-2 bg-purple-600/30 px-2 py-1 rounded-full text-xs font-semibold text-purple-300">
                        {player.score} puan
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-4">
              <EnhancedButton
                onClick={handleStartGame}
                disabled={players.filter(p => p.isReady).length < 2}
                variant="primary"
                size="lg"
                className="flex-1"
              >
                <span className="font-bold">Oyunu Başlat</span>
              </EnhancedButton>
              <EnhancedButton
                onClick={handleLeaveRoom}
                variant="outline"
                size="lg"
              >
                <X className="w-5 h-5" />
                <span className="font-bold">Çıkış</span>
              </EnhancedButton>
            </div>
          </motion.div>
        </div>
      )}

      {gameState === 'playing' && currentProduct && (
        <GameRound
          product={currentProduct}
          players={players}
          roundNumber={currentRound + 1}
          totalRounds={totalRounds}
          timeLimit={timeLeft}
          onGuess={handleGuess}
          onNextRound={handleNextRound}
        />
      )}

      {gameState === 'finished' && (
        <div className="container-custom max-w-4xl pt-24 pb-12">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card rounded-3xl p-12 text-center"
          >
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center mx-auto mb-6 shadow-glow animate-pulse-glow">
              <Trophy className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-h3 gradient-text mb-4">Oyun Bitti!</h1>
            <p className="text-text-secondary mb-8">Sonuçlar hesaplanıyor...</p>
            
            {/* Leaderboard */}
            <div className="space-y-3 mb-8">
              {players
                .sort((a, b) => b.score - a.score)
                .map((player, index) => (
                  <motion.div
                  key={player.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`glass-card rounded-xl p-4 flex items-center gap-4 ${
                    index === 0 ? 'border-2 border-yellow-500 shadow-glow-sm' : ''
                  }`}
                >
                  <div className="text-2xl font-bold gradient-text w-8">
                    #{index + 1}
                  </div>
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-white font-bold">
                    {player.username.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 text-left">
                    <p className="font-semibold text-white">{player.username}</p>
                  </div>
                  <div className="text-2xl font-bold text-purple-300">
                    {player.score}
                  </div>
                </motion.div>
                ))}
            </div>
            
            <div className="flex gap-4 justify-center">
              <EnhancedButton
                onClick={() => router.push('/play')}
                variant="primary"
                size="lg"
              >
                Tekrar Oyna
              </EnhancedButton>
              <EnhancedButton
                onClick={() => router.push('/')}
                variant="outline"
                size="lg"
              >
                Ana Sayfa
              </EnhancedButton>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}
                            className="w-full px-6 py-4 bg-white/10 border-2 border-white/20 rounded-2xl text-white text-2xl font-bold text-center focus:border-purple-500 focus:outline-none transition-colors placeholder-white/30"
                          />
                          <div className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 text-sm">
                            ₺
                          </div>
                        </div>
                        
                        <button
                          onClick={submitGuess}
                          disabled={!guess}
                          className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-2xl font-bold text-xl text-white transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-2xl"
                        >
                          Tahmin Et
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </div>

            {/* Leaderboard */}
            <div className="lg:col-span-1">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl p-6 border border-white/10"
              >
                <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-yellow-400" />
                  Sıralama
                </h3>
                
                <div className="space-y-3">
                  {players
                    .sort((a, b) => b.score - a.score)
                    .map((player, index) => (
                      <motion.div
                        key={player.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className={`flex items-center gap-3 p-3 rounded-xl transition-all ${
                          player.id === 1 
                            ? 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30' 
                            : 'bg-white/5'
                        }`}
                      >
                        <div className="text-2xl font-bold text-white/60 w-6">
                          {index + 1}
                        </div>
                        <div className="text-3xl">{player.avatar}</div>
                        <div className="flex-1">
                          <p className="font-semibold text-white text-sm">{player.name}</p>
                          {player.streak && player.streak > 1 && (
                            <div className="flex items-center gap-1 text-orange-400 text-xs">
                              <Flame className="w-3 h-3" />
                              {player.streak} streak
                            </div>
                          )}
                        </div>
                        <div className="text-white font-bold">{player.score}</div>
                      </motion.div>
                    ))}
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ROUND END STATE
  if (gameState === 'round_end' && roundResult) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl w-full mx-4"
        >
          <div className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/10">
            {/* Result Header */}
            <div className="text-center mb-8">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="text-8xl mb-4"
              >
                {roundResult.emoji}
              </motion.div>
              <h2 className="text-4xl font-bold text-white mb-2">{roundResult.message}</h2>
              <p className="text-white/60">Tur {round} tamamlandı</p>
            </div>

            {/* Result Details */}
            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-white/10 rounded-2xl p-6 text-center">
                <p className="text-white/60 text-sm mb-2">Gerçek Fiyat</p>
                <p className="text-3xl font-bold text-white">₺{roundResult.actualPrice}</p>
              </div>
              <div className="bg-white/10 rounded-2xl p-6 text-center">
                <p className="text-white/60 text-sm mb-2">Tahmininiz</p>
                <p className="text-3xl font-bold text-white">₺{roundResult.userGuess}</p>
              </div>
              <div className="bg-white/10 rounded-2xl p-6 text-center">
                <p className="text-white/60 text-sm mb-2">Fark</p>
                <p className="text-3xl font-bold text-white">₺{roundResult.difference}</p>
              </div>
              <div className="bg-white/10 rounded-2xl p-6 text-center">
                <p className="text-white/60 text-sm mb-2">Kazanılan Puan</p>
                <p className="text-3xl font-bold text-green-400">+{roundResult.points}</p>
              </div>
            </div>

            {/* Accuracy Meter */}
            <div className="mb-8">
              <div className="flex justify-between text-sm text-white/60 mb-2">
                <span>Doğruluk</span>
                <span>{(100 - roundResult.percentageDiff).toFixed(1)}%</span>
              </div>
              <div className="h-4 bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${100 - roundResult.percentageDiff}%` }}
                  className={`h-full rounded-full ${
                    roundResult.percentageDiff <= 20 
                      ? 'bg-gradient-to-r from-green-500 to-emerald-500' 
                      : roundResult.percentageDiff <= 40 
                      ? 'bg-gradient-to-r from-yellow-500 to-orange-500' 
                      : 'bg-gradient-to-r from-red-500 to-pink-500'
                  }`}
                />
              </div>
            </div>

            {/* Action Button */}
            <button
              onClick={nextRound}
              className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-2xl font-bold text-xl text-white transition-all transform hover:scale-105 shadow-2xl"
            >
              {round < totalRounds ? 'Sonraki Tur' : 'Sonuçları Gör'}
            </button>
          </div>
        </motion.div>
      </div>
    )
  }

  // GAME END STATE
  if (gameState === 'game_end') {
    const winner = players.sort((a, b) => b.score - a.score)[0]
    const isWinner = winner.id === 1

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-yellow-500/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-3xl w-full mx-4"
        >
          <div className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/10">
            {/* Winner Announcement */}
            <div className="text-center mb-8">
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                className="text-8xl mb-4"
              >
                {isWinner ? '🏆' : '🎉'}
              </motion.div>
              <h2 className="text-5xl font-bold text-white mb-2">
                {isWinner ? 'Kazandın!' : 'Oyun Bitti!'}
              </h2>
              <p className="text-white/60 text-xl">
                {isWinner ? 'Mükemmel performans!' : `${winner.name} kazandı!`}
              </p>
            </div>

            {/* Final Leaderboard */}
            <div className="bg-white/10 rounded-2xl p-6 mb-8">
              <h3 className="text-2xl font-bold text-white mb-4 text-center">Final Sıralaması</h3>
              <div className="space-y-3">
                {players
                  .sort((a, b) => b.score - a.score)
                  .map((player, index) => (
                    <motion.div
                      key={player.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className={`flex items-center gap-4 p-4 rounded-xl ${
                        index === 0 
                          ? 'bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border-2 border-yellow-500/50' 
                          : index === 1 
                          ? 'bg-gradient-to-r from-gray-400/20 to-gray-500/20 border border-gray-400/30' 
                          : index === 2 
                          ? 'bg-gradient-to-r from-orange-600/20 to-orange-700/20 border border-orange-600/30' 
                          : 'bg-white/5'
                      }`}
                    >
                      <div className="text-3xl font-bold text-white/60 w-8">
                        {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : index + 1}
                      </div>
                      <div className="text-4xl">{player.avatar}</div>
                      <div className="flex-1">
                        <p className="font-bold text-white">{player.name}</p>
                        {player.id === 1 && (
                          <p className="text-sm text-white/60">Sen</p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-white">{player.score}</p>
                        <p className="text-sm text-white/60">puan</p>
                      </div>
                    </motion.div>
                  ))}
              </div>
            </div>

            {/* Game Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-white/10 rounded-xl p-4 text-center">
                <p className="text-white/60 text-sm mb-1">Toplam Tahmin</p>
                <p className="text-2xl font-bold text-white">{gameStats.totalGuesses}</p>
              </div>
              <div className="bg-white/10 rounded-xl p-4 text-center">
                <p className="text-white/60 text-sm mb-1">Doğru Tahmin</p>
                <p className="text-2xl font-bold text-green-400">{gameStats.correctGuesses}</p>
              </div>
              <div className="bg-white/10 rounded-xl p-4 text-center">
                <p className="text-white/60 text-sm mb-1">Ortalama Doğruluk</p>
                <p className="text-2xl font-bold text-white">{gameStats.averageAccuracy.toFixed(1)}%</p>
              </div>
              <div className="bg-white/10 rounded-xl p-4 text-center">
                <p className="text-white/60 text-sm mb-1">En Hızlı</p>
                <p className="text-2xl font-bold text-white">{gameStats.fastestTime}s</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4">
              <button
                onClick={resetGame}
                className="flex-1 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-2xl font-bold text-xl text-white transition-all transform hover:scale-105 shadow-2xl"
              >
                Tekrar Oyna
              </button>
              <button
                onClick={leaveRoom}
                className="flex-1 py-4 bg-white/10 hover:bg-white/20 rounded-2xl font-bold text-xl text-white transition-all"
              >
                Çıkış Yap
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    )
  }

  return null
}
      streak: 0 
    })))
  }

  const leaveRoom = () => {
    playSound('lose')
    router.push('/')
  }

  // LOBBY STATE
  if (gameState === 'lobby') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
        </div>

        <div className="container mx-auto px-4 py-8 relative">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <button
              onClick={leaveRoom}
              className="flex items-center gap-2 text-white/80 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="font-medium">Çıkış</span>
            </button>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-white"
              >
                {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
              </button>
              <button className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-white">
                <Settings className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="max-w-5xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/10"
            >
              {/* Room Code Display */}
              <div className="text-center mb-8">
                <motion.div
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  className="inline-flex items-center gap-4 bg-gradient-to-r from-purple-500/20 to-pink-500/20 px-8 py-4 rounded-2xl border border-purple-500/30 mb-6"
                >
                  <Sparkles className="w-8 h-8 text-purple-400" />
                  <span className="text-4xl font-bold text-white tracking-wider">{roomCode}</span>
                  <Sparkles className="w-8 h-8 text-pink-400" />
                </motion.div>
                <h1 className="text-5xl font-bold text-white mb-3">Oyun Odası</h1>
                <p className="text-xl text-white/70">Hoş geldin, {username}!</p>
              </div>

              {/* Invite Section */}
              <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-2xl p-6 mb-8 border border-white/10">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-white mb-1 flex items-center gap-2">
                      <Users className="w-5 h-5" />
                      Arkadaşlarını Davet Et
                    </p>
                    <p className="text-sm text-white/60">Daha fazla oyuncu = daha fazla eğlence!</p>
                  </div>
                  <button
                    onClick={copyInviteLink}
                    className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-6 py-3 rounded-xl transition-all text-white font-medium"
                  >
                    {copied ? (
                      <>
                        <Check className="w-5 h-5 text-green-400" />
                        Kopyalandı
                      </>
                    ) : (
                      <>
                        <Copy className="w-5 h-5" />
                        Link Kopyala
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Players Grid */}
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Oyuncular ({players.length}/8)
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {players.map((player, index) => (
                    <motion.div
                      key={player.id}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.1 }}
                      className={`relative p-4 rounded-xl border-2 transition-all ${
                        player.id === 1 
                          ? 'bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-500/50' 
                          : 'bg-white/5 border-white/10'
                      }`}
                    >
                      {player.isHost && (
                        <div className="absolute -top-2 -right-2 bg-yellow-500 rounded-full p-1">
                          <Crown className="w-4 h-4 text-white" />
                        </div>
                      )}
                      <div className="text-4xl mb-2">{player.avatar}</div>
                      <p className="font-semibold text-white text-sm truncate">{player.name}</p>
                      <div className="flex items-center gap-1 mt-1">
                        {player.ready ? (
                          <span className="text-green-400 text-xs flex items-center gap-1">
                            <Check className="w-3 h-3" />
                            Hazır
                          </span>
                        ) : (
                          <span className="text-yellow-400 text-xs">Hazır değil</span>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Action Button */}
              <div className="flex justify-center">
                <button
                  onClick={startGame}
                  disabled={players.length < 1}
                  className="group relative px-12 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-2xl font-bold text-xl text-white transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-2xl"
                >
                  <div className="flex items-center gap-3">
                    <Play className="w-6 h-6" />
                    <span>Oyunu Başlat</span>
                    <Sparkles className="w-6 h-6 animate-pulse" />
                  </div>
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 blur-xl opacity-50 group-hover:opacity-75 transition-opacity" />
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    )
  }

  // COUNTDOWN STATE
  if (gameState === 'countdown') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>
        
        <motion.div
          key={countdown}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          className="relative"
        >
          <div className="text-[200px] font-bold text-white animate-pulse">
            {countdown}
          </div>
          <div className="text-4xl text-white/80 text-center">
            {countdown === 3 ? 'Hazır olun!' : countdown === 2 ? 'Hazır!' : 'Başla!'}
          </div>
        </motion.div>
      </div>
    )
  }

  // PLAYING STATE
  if (gameState === 'playing') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>

        <div className="container mx-auto px-4 py-6 relative">
          {/* Game Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="bg-white/10 px-4 py-2 rounded-xl">
                <span className="text-white/60 text-sm">Tur</span>
                <p className="text-white font-bold text-xl">{round}/{totalRounds}</p>
              </div>
              <div className="bg-white/10 px-4 py-2 rounded-xl">
                <span className="text-white/60 text-sm">Süre</span>
                <p className={`font-bold text-xl ${timeLeft <= 5 ? 'text-red-400 animate-pulse' : 'text-white'}`}>
                  {timeLeft}s
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 px-4 py-2 rounded-xl border border-purple-500/30">
                <span className="text-white/60 text-sm">Skor</span>
                <p className="text-white font-bold text-xl">{players[0]?.score || 0}</p>
              </div>
              <button
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-white"
              >
                {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Game Area */}
            <div className="lg:col-span-2">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/10"
              >
                {/* Product Display */}
                <AnimatePresence mode="wait">
                  {animationPhase === 'product' && currentProduct && (
                    <motion.div
                      key="product"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="text-center"
                    >
                      <div className="relative mb-6">
                        <div className="aspect-video bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-2xl flex items-center justify-center mb-4 border border-white/10 overflow-hidden">
                          {currentProduct.realImageUrl ? (
                            <img 
                              src={currentProduct.realImageUrl} 
                              alt={currentProduct.name}
                              className="w-full h-full object-contain p-4"
                              onError={(e) => {
                                // Fallback to emoji if image fails to load
                                e.currentTarget.style.display = 'none';
                                e.currentTarget.parentElement!.innerHTML = `<span class="text-8xl">${currentProduct.image}</span>`;
                              }}
                            />
                          ) : (
                            <span className="text-8xl">{currentProduct.image}</span>
                          )}
                        </div>
                        <div className="absolute top-2 right-2 bg-purple-500/30 px-3 py-1 rounded-full text-white text-sm backdrop-blur-sm">
                          {currentProduct.category}
                        </div>
                      </div>
                      
                      <h2 className="text-3xl font-bold text-white mb-2">{currentProduct.name}</h2>
                      <p className="text-white/60 mb-4">{currentProduct.brand} • {currentProduct.country}</p>
                      <p className="text-white/80 text-sm mb-6">{currentProduct.description}</p>
                    </motion.div>
                  )}

                  {animationPhase === 'guess' && currentProduct && (
                    <motion.div
                      key="guess"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-6"
                    >
                      <div className="text-center">
                        <div className="aspect-video bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-2xl flex items-center justify-center mb-4 border border-white/10 overflow-hidden">
                          {currentProduct.realImageUrl ? (
                            <img 
                              src={currentProduct.realImageUrl} 
                              alt={currentProduct.name}
                              className="w-full h-full object-contain p-4"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                                e.currentTarget.parentElement!.innerHTML = `<span class="text-8xl">${currentProduct.image}</span>`;
                              }}
                            />
                          ) : (
                            <span className="text-8xl">{currentProduct.image}</span>
                          )}
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-2">{currentProduct.name}</h2>
                        <p className="text-white/60">{currentProduct.brand}</p>
                      </div>

                      <div className="space-y-4">
                        <label className="text-white font-semibold text-lg block">
                          Fiyat Tahmininiz (₺)
                        </label>
                        <div className="relative">
                          <input
                            ref={inputRef}
                            type="number"
                            value={guess}
                            onChange={(e) => setGuess(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && submitGuess()}
                            placeholder="Fiyatı tahmin et..."
                            className="w-full px-6 py-4 bg-white/10 border-2 border-white/20 rounded-2xl text-white text-2xl font-bold text-center focus:border-purple-500 focus:outline-none transition-colors placeholder-white/30"
                          />
                          <div className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 text-sm">
                            ₺
                          </div>
                        </div>
                        
                        <button
                          onClick={submitGuess}
                          disabled={!guess}
                          className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-2xl font-bold text-xl text-white transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-2xl"
                        >
                          Tahmin Et
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </div>

            {/* Leaderboard */}
            <div className="lg:col-span-1">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl p-6 border border-white/10"
              >
                <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-yellow-400" />
                  Sıralama
                </h3>
                
                <div className="space-y-3">
                  {players
                    .sort((a, b) => b.score - a.score)
                    .map((player, index) => (
                      <motion.div
                        key={player.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className={`flex items-center gap-3 p-3 rounded-xl transition-all ${
                          player.id === 1 
                            ? 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30' 
                            : 'bg-white/5'
                        }`}
                      >
                        <div className="text-2xl font-bold text-white/60 w-6">
                          {index + 1}
                        </div>
                        <div className="text-3xl">{player.avatar}</div>
                        <div className="flex-1">
                          <p className="font-semibold text-white text-sm">{player.name}</p>
                          {player.streak && player.streak > 1 && (
                            <div className="flex items-center gap-1 text-orange-400 text-xs">
                              <Flame className="w-3 h-3" />
                              {player.streak} streak
                            </div>
                          )}
                        </div>
                        <div className="text-white font-bold">{player.score}</div>
                      </motion.div>
                    ))}
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ROUND END STATE
  if (gameState === 'round_end' && roundResult) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl w-full mx-4"
        >
          <div className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/10">
            {/* Result Header */}
            <div className="text-center mb-8">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="text-8xl mb-4"
              >
                {roundResult.emoji}
              </motion.div>
              <h2 className="text-4xl font-bold text-white mb-2">{roundResult.message}</h2>
              <p className="text-white/60">Tur {round} tamamlandı</p>
            </div>

            {/* Result Details */}
            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-white/10 rounded-2xl p-6 text-center">
                <p className="text-white/60 text-sm mb-2">Gerçek Fiyat</p>
                <p className="text-3xl font-bold text-white">₺{roundResult.actualPrice}</p>
              </div>
              <div className="bg-white/10 rounded-2xl p-6 text-center">
                <p className="text-white/60 text-sm mb-2">Tahmininiz</p>
                <p className="text-3xl font-bold text-white">₺{roundResult.userGuess}</p>
              </div>
              <div className="bg-white/10 rounded-2xl p-6 text-center">
                <p className="text-white/60 text-sm mb-2">Fark</p>
                <p className="text-3xl font-bold text-white">₺{roundResult.difference}</p>
              </div>
              <div className="bg-white/10 rounded-2xl p-6 text-center">
                <p className="text-white/60 text-sm mb-2">Kazanılan Puan</p>
                <p className="text-3xl font-bold text-green-400">+{roundResult.points}</p>
              </div>
            </div>

            {/* Accuracy Meter */}
            <div className="mb-8">
              <div className="flex justify-between text-sm text-white/60 mb-2">
                <span>Doğruluk</span>
                <span>{(100 - roundResult.percentageDiff).toFixed(1)}%</span>
              </div>
              <div className="h-4 bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${100 - roundResult.percentageDiff}%` }}
                  className={`h-full rounded-full ${
                    roundResult.percentageDiff <= 20 
                      ? 'bg-gradient-to-r from-green-500 to-emerald-500' 
                      : roundResult.percentageDiff <= 40 
                      ? 'bg-gradient-to-r from-yellow-500 to-orange-500' 
                      : 'bg-gradient-to-r from-red-500 to-pink-500'
                  }`}
                />
              </div>
            </div>

            {/* Action Button */}
            <button
              onClick={nextRound}
              className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-2xl font-bold text-xl text-white transition-all transform hover:scale-105 shadow-2xl"
            >
              {round < totalRounds ? 'Sonraki Tur' : 'Sonuçları Gör'}
            </button>
          </div>
        </motion.div>
      </div>
    )
  }

  // GAME END STATE
  if (gameState === 'game_end') {
    const winner = players.sort((a, b) => b.score - a.score)[0]
    const isWinner = winner.id === 1

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-yellow-500/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-3xl w-full mx-4"
        >
          <div className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/10">
            {/* Winner Announcement */}
            <div className="text-center mb-8">
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                className="text-8xl mb-4"
              >
                {isWinner ? '🏆' : '🎉'}
              </motion.div>
              <h2 className="text-5xl font-bold text-white mb-2">
                {isWinner ? 'Kazandın!' : 'Oyun Bitti!'}
              </h2>
              <p className="text-white/60 text-xl">
                {isWinner ? 'Mükemmel performans!' : `${winner.name} kazandı!`}
              </p>
            </div>

            {/* Final Leaderboard */}
            <div className="bg-white/10 rounded-2xl p-6 mb-8">
              <h3 className="text-2xl font-bold text-white mb-4 text-center">Final Sıralaması</h3>
              <div className="space-y-3">
                {players
                  .sort((a, b) => b.score - a.score)
                  .map((player, index) => (
                    <motion.div
                      key={player.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className={`flex items-center gap-4 p-4 rounded-xl ${
                        index === 0 
                          ? 'bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border-2 border-yellow-500/50' 
                          : index === 1 
                          ? 'bg-gradient-to-r from-gray-400/20 to-gray-500/20 border border-gray-400/30' 
                          : index === 2 
                          ? 'bg-gradient-to-r from-orange-600/20 to-orange-700/20 border border-orange-600/30' 
                          : 'bg-white/5'
                      }`}
                    >
                      <div className="text-3xl font-bold text-white/60 w-8">
                        {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : index + 1}
                      </div>
                      <div className="text-4xl">{player.avatar}</div>
                      <div className="flex-1">
                        <p className="font-bold text-white">{player.name}</p>
                        {player.id === 1 && (
                          <p className="text-sm text-white/60">Sen</p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-white">{player.score}</p>
                        <p className="text-sm text-white/60">puan</p>
                      </div>
                    </motion.div>
                  ))}
              </div>
            </div>

            {/* Game Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-white/10 rounded-xl p-4 text-center">
                <p className="text-white/60 text-sm mb-1">Toplam Tahmin</p>
                <p className="text-2xl font-bold text-white">{gameStats.totalGuesses}</p>
              </div>
              <div className="bg-white/10 rounded-xl p-4 text-center">
                <p className="text-white/60 text-sm mb-1">Doğru Tahmin</p>
                <p className="text-2xl font-bold text-green-400">{gameStats.correctGuesses}</p>
              </div>
              <div className="bg-white/10 rounded-xl p-4 text-center">
                <p className="text-white/60 text-sm mb-1">Ortalama Doğruluk</p>
                <p className="text-2xl font-bold text-white">{gameStats.averageAccuracy.toFixed(1)}%</p>
              </div>
              <div className="bg-white/10 rounded-xl p-4 text-center">
                <p className="text-white/60 text-sm mb-1">En Hızlı</p>
                <p className="text-2xl font-bold text-white">{gameStats.fastestTime}s</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4">
              <button
                onClick={resetGame}
                className="flex-1 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-2xl font-bold text-xl text-white transition-all transform hover:scale-105 shadow-2xl"
              >
                Tekrar Oyna
              </button>
              <button
                onClick={leaveRoom}
                className="flex-1 py-4 bg-white/10 hover:bg-white/20 rounded-2xl font-bold text-xl text-white transition-all"
              >
                Çıkış Yap
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    )
  }

  return null
}
      ready: p.id === 1 ? false : true,
      streak: 0 
    })))
  }

  const leaveRoom = () => {
    playSound('lose')
    router.push('/')
  }

  // LOBBY STATE
  if (gameState === 'lobby') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
        </div>

        <div className="container mx-auto px-4 py-8 relative">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <button
              onClick={leaveRoom}
              className="flex items-center gap-2 text-white/80 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="font-medium">Çıkış</span>
            </button>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-white"
              >
                {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
              </button>
              <button className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-white">
                <Settings className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="max-w-5xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/10"
            >
              {/* Room Code Display */}
              <div className="text-center mb-8">
                <motion.div
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  className="inline-flex items-center gap-4 bg-gradient-to-r from-purple-500/20 to-pink-500/20 px-8 py-4 rounded-2xl border border-purple-500/30 mb-6"
                >
                  <Sparkles className="w-8 h-8 text-purple-400" />
                  <span className="text-4xl font-bold text-white tracking-wider">{roomCode}</span>
                  <Sparkles className="w-8 h-8 text-pink-400" />
                </motion.div>
                <h1 className="text-5xl font-bold text-white mb-3">Oyun Odası</h1>
                <p className="text-xl text-white/70">Hoş geldin, {username}!</p>
              </div>

              {/* Invite Section */}
              <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-2xl p-6 mb-8 border border-white/10">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-white mb-1 flex items-center gap-2">
                      <Users className="w-5 h-5" />
                      Arkadaşlarını Davet Et
                    </p>
                    <p className="text-sm text-white/60">Daha fazla oyuncu = daha fazla eğlence!</p>
                  </div>
                  <button
                    onClick={copyInviteLink}
                    className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-6 py-3 rounded-xl transition-all text-white font-medium"
                  >
                    {copied ? (
                      <>
                        <Check className="w-5 h-5 text-green-400" />
                        Kopyalandı
                      </>
                    ) : (
                      <>
                        <Copy className="w-5 h-5" />
                        Link Kopyala
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Players Grid */}
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Oyuncular ({players.length}/8)
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {players.map((player, index) => (
                    <motion.div
                      key={player.id}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.1 }}
                      className={`relative p-4 rounded-xl border-2 transition-all ${
                        player.id === 1 
                          ? 'bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-500/50' 
                          : 'bg-white/5 border-white/10'
                      }`}
                    >
                      {player.isHost && (
                        <div className="absolute -top-2 -right-2 bg-yellow-500 rounded-full p-1">
                          <Crown className="w-4 h-4 text-white" />
                        </div>
                      )}
                      <div className="text-4xl mb-2">{player.avatar}</div>
                      <p className="font-semibold text-white text-sm truncate">{player.name}</p>
                      <div className="flex items-center gap-1 mt-1">
                        {player.ready ? (
                          <span className="text-green-400 text-xs flex items-center gap-1">
                            <Check className="w-3 h-3" />
                            Hazır
                          </span>
                        ) : (
                          <span className="text-yellow-400 text-xs">Hazır değil</span>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Action Button */}
              <div className="flex justify-center">
                <button
                  onClick={startGame}
                  disabled={players.length < 1}
                  className="group relative px-12 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-2xl font-bold text-xl text-white transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-2xl"
                >
                  <div className="flex items-center gap-3">
                    <Play className="w-6 h-6" />
                    <span>Oyunu Başlat</span>
                    <Sparkles className="w-6 h-6 animate-pulse" />
                  </div>
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 blur-xl opacity-50 group-hover:opacity-75 transition-opacity" />
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    )
  }

  // COUNTDOWN STATE
  if (gameState === 'countdown') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>
        
        <motion.div
          key={countdown}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          className="relative"
        >
          <div className="text-[200px] font-bold text-white animate-pulse">
            {countdown}
          </div>
          <div className="text-4xl text-white/80 text-center">
            {countdown === 3 ? 'Hazır olun!' : countdown === 2 ? 'Hazır!' : 'Başla!'}
          </div>
        </motion.div>
      </div>
    )
  }

  // PLAYING STATE
  if (gameState === 'playing') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>

        <div className="container mx-auto px-4 py-6 relative">
          {/* Game Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="bg-white/10 px-4 py-2 rounded-xl">
                <span className="text-white/60 text-sm">Tur</span>
                <p className="text-white font-bold text-xl">{round}/{totalRounds}</p>
              </div>
              <div className="bg-white/10 px-4 py-2 rounded-xl">
                <span className="text-white/60 text-sm">Süre</span>
                <p className={`font-bold text-xl ${timeLeft <= 5 ? 'text-red-400 animate-pulse' : 'text-white'}`}>
                  {timeLeft}s
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 px-4 py-2 rounded-xl border border-purple-500/30">
                <span className="text-white/60 text-sm">Skor</span>
                <p className="text-white font-bold text-xl">{players[0]?.score || 0}</p>
              </div>
              <button
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-white"
              >
                {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Game Area */}
            <div className="lg:col-span-2">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/10"
              >
                {/* Product Display */}
                <AnimatePresence mode="wait">
                  {animationPhase === 'product' && currentProduct && (
                    <motion.div
                      key="product"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="text-center"
                    >
                      <div className="relative mb-6">
                        <div className="aspect-video bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-2xl flex items-center justify-center mb-4 border border-white/10 overflow-hidden">
                          {currentProduct.realImageUrl ? (
                            <img 
                              src={currentProduct.realImageUrl} 
                              alt={currentProduct.name}
                              className="w-full h-full object-contain p-4"
                              onError={(e) => {
                                // Fallback to emoji if image fails to load
                                e.currentTarget.style.display = 'none';
                                e.currentTarget.parentElement!.innerHTML = `<span class="text-8xl">${currentProduct.image}</span>`;
                              }}
                            />
                          ) : (
                            <span className="text-8xl">{currentProduct.image}</span>
                          )}
                        </div>
                        <div className="absolute top-2 right-2 bg-purple-500/30 px-3 py-1 rounded-full text-white text-sm backdrop-blur-sm">
                          {currentProduct.category}
                        </div>
                      </div>
                      
                      <h2 className="text-3xl font-bold text-white mb-2">{currentProduct.name}</h2>
                      <p className="text-white/60 mb-4">{currentProduct.brand} • {currentProduct.country}</p>
                      <p className="text-white/80 text-sm mb-6">{currentProduct.description}</p>
                    </motion.div>
                  )}

                  {animationPhase === 'guess' && currentProduct && (
                    <motion.div
                      key="guess"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-6"
                    >
                      <div className="text-center">
                        <div className="aspect-video bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-2xl flex items-center justify-center mb-4 border border-white/10 overflow-hidden">
                          {currentProduct.realImageUrl ? (
                            <img 
                              src={currentProduct.realImageUrl} 
                              alt={currentProduct.name}
                              className="w-full h-full object-contain p-4"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                                e.currentTarget.parentElement!.innerHTML = `<span class="text-8xl">${currentProduct.image}</span>`;
                              }}
                            />
                          ) : (
                            <span className="text-8xl">{currentProduct.image}</span>
                          )}
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-2">{currentProduct.name}</h2>
                        <p className="text-white/60">{currentProduct.brand}</p>
                      </div>

                      <div className="space-y-4">
                        <label className="text-white font-semibold text-lg block">
                          Fiyat Tahmininiz (₺)
                        </label>
                        <div className="relative">
                          <input
                            ref={inputRef}
                            type="number"
                            value={guess}
                            onChange={(e) => setGuess(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && submitGuess()}
                            placeholder="Fiyatı tahmin et..."
                            className="w-full px-6 py-4 bg-white/10 border-2 border-white/20 rounded-2xl text-white text-2xl font-bold text-center focus:border-purple-500 focus:outline-none transition-colors placeholder-white/30"
                          />
                          <div className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 text-sm">
                            ₺
                          </div>
                        </div>
                        
                        <button
                          onClick={submitGuess}
                          disabled={!guess}
                          className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-2xl font-bold text-xl text-white transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-2xl"
                        >
                          Tahmin Et
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </div>

            {/* Leaderboard */}
            <div className="lg:col-span-1">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl p-6 border border-white/10"
              >
                <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-yellow-400" />
                  Sıralama
                </h3>
                
                <div className="space-y-3">
                  {players
                    .sort((a, b) => b.score - a.score)
                    .map((player, index) => (
                      <motion.div
                        key={player.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className={`flex items-center gap-3 p-3 rounded-xl transition-all ${
                          player.id === 1 
                            ? 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30' 
                            : 'bg-white/5'
                        }`}
                      >
                        <div className="text-2xl font-bold text-white/60 w-6">
                          {index + 1}
                        </div>
                        <div className="text-3xl">{player.avatar}</div>
                        <div className="flex-1">
                          <p className="font-semibold text-white text-sm">{player.name}</p>
                          {player.streak && player.streak > 1 && (
                            <div className="flex items-center gap-1 text-orange-400 text-xs">
                              <Flame className="w-3 h-3" />
                              {player.streak} streak
                            </div>
                          )}
                        </div>
                        <div className="text-white font-bold">{player.score}</div>
                      </motion.div>
                    ))}
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ROUND END STATE
  if (gameState === 'round_end' && roundResult) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl w-full mx-4"
        >
          <div className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/10">
            {/* Result Header */}
            <div className="text-center mb-8">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="text-8xl mb-4"
              >
                {roundResult.emoji}
              </motion.div>
              <h2 className="text-4xl font-bold text-white mb-2">{roundResult.message}</h2>
              <p className="text-white/60">Tur {round} tamamlandı</p>
            </div>

            {/* Result Details */}
            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-white/10 rounded-2xl p-6 text-center">
                <p className="text-white/60 text-sm mb-2">Gerçek Fiyat</p>
                <p className="text-3xl font-bold text-white">₺{roundResult.actualPrice}</p>
              </div>
              <div className="bg-white/10 rounded-2xl p-6 text-center">
                <p className="text-white/60 text-sm mb-2">Tahmininiz</p>
                <p className="text-3xl font-bold text-white">₺{roundResult.userGuess}</p>
              </div>
              <div className="bg-white/10 rounded-2xl p-6 text-center">
                <p className="text-white/60 text-sm mb-2">Fark</p>
                <p className="text-3xl font-bold text-white">₺{roundResult.difference}</p>
              </div>
              <div className="bg-white/10 rounded-2xl p-6 text-center">
                <p className="text-white/60 text-sm mb-2">Kazanılan Puan</p>
                <p className="text-3xl font-bold text-green-400">+{roundResult.points}</p>
              </div>
            </div>

            {/* Accuracy Meter */}
            <div className="mb-8">
              <div className="flex justify-between text-sm text-white/60 mb-2">
                <span>Doğruluk</span>
                <span>{(100 - roundResult.percentageDiff).toFixed(1)}%</span>
              </div>
              <div className="h-4 bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${100 - roundResult.percentageDiff}%` }}
                  className={`h-full rounded-full ${
                    roundResult.percentageDiff <= 20 
                      ? 'bg-gradient-to-r from-green-500 to-emerald-500' 
                      : roundResult.percentageDiff <= 40 
                      ? 'bg-gradient-to-r from-yellow-500 to-orange-500' 
                      : 'bg-gradient-to-r from-red-500 to-pink-500'
                  }`}
                />
              </div>
            </div>

            {/* Action Button */}
            <button
              onClick={nextRound}
              className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-2xl font-bold text-xl text-white transition-all transform hover:scale-105 shadow-2xl"
            >
              {round < totalRounds ? 'Sonraki Tur' : 'Sonuçları Gör'}
            </button>
          </div>
        </motion.div>
      </div>
    )
  }

  // GAME END STATE
  if (gameState === 'game_end') {
    const winner = players.sort((a, b) => b.score - a.score)[0]
    const isWinner = winner.id === 1

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-yellow-500/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-3xl w-full mx-4"
        >
          <div className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/10">
            {/* Winner Announcement */}
            <div className="text-center mb-8">
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                className="text-8xl mb-4"
              >
                {isWinner ? '🏆' : '🎉'}
              </motion.div>
              <h2 className="text-5xl font-bold text-white mb-2">
                {isWinner ? 'Kazandın!' : 'Oyun Bitti!'}
              </h2>
              <p className="text-white/60 text-xl">
                {isWinner ? 'Mükemmel performans!' : `${winner.name} kazandı!`}
              </p>
            </div>

            {/* Final Leaderboard */}
            <div className="bg-white/10 rounded-2xl p-6 mb-8">
              <h3 className="text-2xl font-bold text-white mb-4 text-center">Final Sıralaması</h3>
              <div className="space-y-3">
                {players
                  .sort((a, b) => b.score - a.score)
                  .map((player, index) => (
                    <motion.div
                      key={player.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className={`flex items-center gap-4 p-4 rounded-xl ${
                        index === 0 
                          ? 'bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border-2 border-yellow-500/50' 
                          : index === 1 
                          ? 'bg-gradient-to-r from-gray-400/20 to-gray-500/20 border border-gray-400/30' 
                          : index === 2 
                          ? 'bg-gradient-to-r from-orange-600/20 to-orange-700/20 border border-orange-600/30' 
                          : 'bg-white/5'
                      }`}
                    >
                      <div className="text-3xl font-bold text-white/60 w-8">
                        {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : index + 1}
                      </div>
                      <div className="text-4xl">{player.avatar}</div>
                      <div className="flex-1">
                        <p className="font-bold text-white">{player.name}</p>
                        {player.id === 1 && (
                          <p className="text-sm text-white/60">Sen</p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-white">{player.score}</p>
                        <p className="text-sm text-white/60">puan</p>
                      </div>
                    </motion.div>
                  ))}
              </div>
            </div>

            {/* Game Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-white/10 rounded-xl p-4 text-center">
                <p className="text-white/60 text-sm mb-1">Toplam Tahmin</p>
                <p className="text-2xl font-bold text-white">{gameStats.totalGuesses}</p>
              </div>
              <div className="bg-white/10 rounded-xl p-4 text-center">
                <p className="text-white/60 text-sm mb-1">Doğru Tahmin</p>
                <p className="text-2xl font-bold text-green-400">{gameStats.correctGuesses}</p>
              </div>
              <div className="bg-white/10 rounded-xl p-4 text-center">
                <p className="text-white/60 text-sm mb-1">Ortalama Doğruluk</p>
                <p className="text-2xl font-bold text-white">{gameStats.averageAccuracy.toFixed(1)}%</p>
              </div>
              <div className="bg-white/10 rounded-xl p-4 text-center">
                <p className="text-white/60 text-sm mb-1">En Hızlı</p>
                <p className="text-2xl font-bold text-white">{gameStats.fastestTime}s</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4">
              <button
                onClick={resetGame}
                className="flex-1 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-2xl font-bold text-xl text-white transition-all transform hover:scale-105 shadow-2xl"
              >
                Tekrar Oyna
              </button>
              <button
                onClick={leaveRoom}
                className="flex-1 py-4 bg-white/10 hover:bg-white/20 rounded-2xl font-bold text-xl text-white transition-all"
              >
                Çıkış Yap
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    )
  }

  return null
}
      score: 0, 
      ready: p.id === 1 ? false : true,
      streak: 0 
    })))
  }

  const leaveRoom = () => {
    playSound('lose')
    router.push('/')
  }

  // LOBBY STATE
  if (gameState === 'lobby') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
        </div>

        <div className="container mx-auto px-4 py-8 relative">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <button
              onClick={leaveRoom}
              className="flex items-center gap-2 text-white/80 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="font-medium">Çıkış</span>
            </button>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-white"
              >
                {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
              </button>
              <button className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-white">
                <Settings className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="max-w-5xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/10"
            >
              {/* Room Code Display */}
              <div className="text-center mb-8">
                <motion.div
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  className="inline-flex items-center gap-4 bg-gradient-to-r from-purple-500/20 to-pink-500/20 px-8 py-4 rounded-2xl border border-purple-500/30 mb-6"
                >
                  <Sparkles className="w-8 h-8 text-purple-400" />
                  <span className="text-4xl font-bold text-white tracking-wider">{roomCode}</span>
                  <Sparkles className="w-8 h-8 text-pink-400" />
                </motion.div>
                <h1 className="text-5xl font-bold text-white mb-3">Oyun Odası</h1>
                <p className="text-xl text-white/70">Hoş geldin, {username}!</p>
              </div>

              {/* Invite Section */}
              <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-2xl p-6 mb-8 border border-white/10">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-white mb-1 flex items-center gap-2">
                      <Users className="w-5 h-5" />
                      Arkadaşlarını Davet Et
                    </p>
                    <p className="text-sm text-white/60">Daha fazla oyuncu = daha fazla eğlence!</p>
                  </div>
                  <button
                    onClick={copyInviteLink}
                    className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-6 py-3 rounded-xl transition-all text-white font-medium"
                  >
                    {copied ? (
                      <>
                        <Check className="w-5 h-5 text-green-400" />
                        Kopyalandı
                      </>
                    ) : (
                      <>
                        <Copy className="w-5 h-5" />
                        Link Kopyala
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Players Grid */}
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Oyuncular ({players.length}/8)
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {players.map((player, index) => (
                    <motion.div
                      key={player.id}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.1 }}
                      className={`relative p-4 rounded-xl border-2 transition-all ${
                        player.id === 1 
                          ? 'bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-500/50' 
                          : 'bg-white/5 border-white/10'
                      }`}
                    >
                      {player.isHost && (
                        <div className="absolute -top-2 -right-2 bg-yellow-500 rounded-full p-1">
                          <Crown className="w-4 h-4 text-white" />
                        </div>
                      )}
                      <div className="text-4xl mb-2">{player.avatar}</div>
                      <p className="font-semibold text-white text-sm truncate">{player.name}</p>
                      <div className="flex items-center gap-1 mt-1">
                        {player.ready ? (
                          <span className="text-green-400 text-xs flex items-center gap-1">
                            <Check className="w-3 h-3" />
                            Hazır
                          </span>
                        ) : (
                          <span className="text-yellow-400 text-xs">Hazır değil</span>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Action Button */}
              <div className="flex justify-center">
                <button
                  onClick={startGame}
                  disabled={players.length < 1}
                  className="group relative px-12 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-2xl font-bold text-xl text-white transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-2xl"
                >
                  <div className="flex items-center gap-3">
                    <Play className="w-6 h-6" />
                    <span>Oyunu Başlat</span>
                    <Sparkles className="w-6 h-6 animate-pulse" />
                  </div>
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 blur-xl opacity-50 group-hover:opacity-75 transition-opacity" />
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    )
  }

  // COUNTDOWN STATE
  if (gameState === 'countdown') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>
        
        <motion.div
          key={countdown}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          className="relative"
        >
          <div className="text-[200px] font-bold text-white animate-pulse">
            {countdown}
          </div>
          <div className="text-4xl text-white/80 text-center">
            {countdown === 3 ? 'Hazır olun!' : countdown === 2 ? 'Hazır!' : 'Başla!'}
          </div>
        </motion.div>
      </div>
    )
  }

  // PLAYING STATE
  if (gameState === 'playing') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>

        <div className="container mx-auto px-4 py-6 relative">
          {/* Game Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="bg-white/10 px-4 py-2 rounded-xl">
                <span className="text-white/60 text-sm">Tur</span>
                <p className="text-white font-bold text-xl">{round}/{totalRounds}</p>
              </div>
              <div className="bg-white/10 px-4 py-2 rounded-xl">
                <span className="text-white/60 text-sm">Süre</span>
                <p className={`font-bold text-xl ${timeLeft <= 5 ? 'text-red-400 animate-pulse' : 'text-white'}`}>
                  {timeLeft}s
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 px-4 py-2 rounded-xl border border-purple-500/30">
                <span className="text-white/60 text-sm">Skor</span>
                <p className="text-white font-bold text-xl">{players[0]?.score || 0}</p>
              </div>
              <button
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-white"
              >
                {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Game Area */}
            <div className="lg:col-span-2">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/10"
              >
                {/* Product Display */}
                <AnimatePresence mode="wait">
                  {animationPhase === 'product' && currentProduct && (
                    <motion.div
                      key="product"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="text-center"
                    >
                      <div className="relative mb-6">
                        <div className="aspect-video bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-2xl flex items-center justify-center mb-4 border border-white/10 overflow-hidden">
                          {currentProduct.realImageUrl ? (
                            <img 
                              src={currentProduct.realImageUrl} 
                              alt={currentProduct.name}
                              className="w-full h-full object-contain p-4"
                              onError={(e) => {
                                // Fallback to emoji if image fails to load
                                e.currentTarget.style.display = 'none';
                                e.currentTarget.parentElement!.innerHTML = `<span class="text-8xl">${currentProduct.image}</span>`;
                              }}
                            />
                          ) : (
                            <span className="text-8xl">{currentProduct.image}</span>
                          )}
                        </div>
                        <div className="absolute top-2 right-2 bg-purple-500/30 px-3 py-1 rounded-full text-white text-sm backdrop-blur-sm">
                          {currentProduct.category}
                        </div>
                      </div>
                      
                      <h2 className="text-3xl font-bold text-white mb-2">{currentProduct.name}</h2>
                      <p className="text-white/60 mb-4">{currentProduct.brand} • {currentProduct.country}</p>
                      <p className="text-white/80 text-sm mb-6">{currentProduct.description}</p>
                    </motion.div>
                  )}

                  {animationPhase === 'guess' && currentProduct && (
                    <motion.div
                      key="guess"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-6"
                    >
                      <div className="text-center">
                        <div className="aspect-video bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-2xl flex items-center justify-center mb-4 border border-white/10 overflow-hidden">
                          {currentProduct.realImageUrl ? (
                            <img 
                              src={currentProduct.realImageUrl} 
                              alt={currentProduct.name}
                              className="w-full h-full object-contain p-4"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                                e.currentTarget.parentElement!.innerHTML = `<span class="text-8xl">${currentProduct.image}</span>`;
                              }}
                            />
                          ) : (
                            <span className="text-8xl">{currentProduct.image}</span>
                          )}
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-2">{currentProduct.name}</h2>
                        <p className="text-white/60">{currentProduct.brand}</p>
                      </div>

                      <div className="space-y-4">
                        <label className="text-white font-semibold text-lg block">
                          Fiyat Tahmininiz (₺)
                        </label>
                        <div className="relative">
                          <input
                            ref={inputRef}
                            type="number"
                            value={guess}
                            onChange={(e) => setGuess(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && submitGuess()}
                            placeholder="Fiyatı tahmin et..."
                            className="w-full px-6 py-4 bg-white/10 border-2 border-white/20 rounded-2xl text-white text-2xl font-bold text-center focus:border-purple-500 focus:outline-none transition-colors placeholder-white/30"
                          />
                          <div className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 text-sm">
                            ₺
                          </div>
                        </div>
                        
                        <button
                          onClick={submitGuess}
                          disabled={!guess}
                          className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-2xl font-bold text-xl text-white transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-2xl"
                        >
                          Tahmin Et
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </div>

            {/* Leaderboard */}
            <div className="lg:col-span-1">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl p-6 border border-white/10"
              >
                <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-yellow-400" />
                  Sıralama
                </h3>
                
                <div className="space-y-3">
                  {players
                    .sort((a, b) => b.score - a.score)
                    .map((player, index) => (
                      <motion.div
                        key={player.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className={`flex items-center gap-3 p-3 rounded-xl transition-all ${
                          player.id === 1 
                            ? 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30' 
                            : 'bg-white/5'
                        }`}
                      >
                        <div className="text-2xl font-bold text-white/60 w-6">
                          {index + 1}
                        </div>
                        <div className="text-3xl">{player.avatar}</div>
                        <div className="flex-1">
                          <p className="font-semibold text-white text-sm">{player.name}</p>
                          {player.streak && player.streak > 1 && (
                            <div className="flex items-center gap-1 text-orange-400 text-xs">
                              <Flame className="w-3 h-3" />
                              {player.streak} streak
                            </div>
                          )}
                        </div>
                        <div className="text-white font-bold">{player.score}</div>
                      </motion.div>
                    ))}
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ROUND END STATE
  if (gameState === 'round_end' && roundResult) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl w-full mx-4"
        >
          <div className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/10">
            {/* Result Header */}
            <div className="text-center mb-8">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="text-8xl mb-4"
              >
                {roundResult.emoji}
              </motion.div>
              <h2 className="text-4xl font-bold text-white mb-2">{roundResult.message}</h2>
              <p className="text-white/60">Tur {round} tamamlandı</p>
            </div>

            {/* Result Details */}
            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-white/10 rounded-2xl p-6 text-center">
                <p className="text-white/60 text-sm mb-2">Gerçek Fiyat</p>
                <p className="text-3xl font-bold text-white">₺{roundResult.actualPrice}</p>
              </div>
              <div className="bg-white/10 rounded-2xl p-6 text-center">
                <p className="text-white/60 text-sm mb-2">Tahmininiz</p>
                <p className="text-3xl font-bold text-white">₺{roundResult.userGuess}</p>
              </div>
              <div className="bg-white/10 rounded-2xl p-6 text-center">
                <p className="text-white/60 text-sm mb-2">Fark</p>
                <p className="text-3xl font-bold text-white">₺{roundResult.difference}</p>
              </div>
              <div className="bg-white/10 rounded-2xl p-6 text-center">
                <p className="text-white/60 text-sm mb-2">Kazanılan Puan</p>
                <p className="text-3xl font-bold text-green-400">+{roundResult.points}</p>
              </div>
            </div>

            {/* Accuracy Meter */}
            <div className="mb-8">
              <div className="flex justify-between text-sm text-white/60 mb-2">
                <span>Doğruluk</span>
                <span>{(100 - roundResult.percentageDiff).toFixed(1)}%</span>
              </div>
              <div className="h-4 bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${100 - roundResult.percentageDiff}%` }}
                  className={`h-full rounded-full ${
                    roundResult.percentageDiff <= 20 
                      ? 'bg-gradient-to-r from-green-500 to-emerald-500' 
                      : roundResult.percentageDiff <= 40 
                      ? 'bg-gradient-to-r from-yellow-500 to-orange-500' 
                      : 'bg-gradient-to-r from-red-500 to-pink-500'
                  }`}
                />
              </div>
            </div>

            {/* Action Button */}
            <button
              onClick={nextRound}
              className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-2xl font-bold text-xl text-white transition-all transform hover:scale-105 shadow-2xl"
            >
              {round < totalRounds ? 'Sonraki Tur' : 'Sonuçları Gör'}
            </button>
          </div>
        </motion.div>
      </div>
    )
  }

  // GAME END STATE
  if (gameState === 'game_end') {
    const winner = players.sort((a, b) => b.score - a.score)[0]
    const isWinner = winner.id === 1

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-yellow-500/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-3xl w-full mx-4"
        >
          <div className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/10">
            {/* Winner Announcement */}
            <div className="text-center mb-8">
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                className="text-8xl mb-4"
              >
                {isWinner ? '🏆' : '🎉'}
              </motion.div>
              <h2 className="text-5xl font-bold text-white mb-2">
                {isWinner ? 'Kazandın!' : 'Oyun Bitti!'}
              </h2>
              <p className="text-white/60 text-xl">
                {isWinner ? 'Mükemmel performans!' : `${winner.name} kazandı!`}
              </p>
            </div>

            {/* Final Leaderboard */}
            <div className="bg-white/10 rounded-2xl p-6 mb-8">
              <h3 className="text-2xl font-bold text-white mb-4 text-center">Final Sıralaması</h3>
              <div className="space-y-3">
                {players
                  .sort((a, b) => b.score - a.score)
                  .map((player, index) => (
                    <motion.div
                      key={player.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className={`flex items-center gap-4 p-4 rounded-xl ${
                        index === 0 
                          ? 'bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border-2 border-yellow-500/50' 
                          : index === 1 
                          ? 'bg-gradient-to-r from-gray-400/20 to-gray-500/20 border border-gray-400/30' 
                          : index === 2 
                          ? 'bg-gradient-to-r from-orange-600/20 to-orange-700/20 border border-orange-600/30' 
                          : 'bg-white/5'
                      }`}
                    >
                      <div className="text-3xl font-bold text-white/60 w-8">
                        {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : index + 1}
                      </div>
                      <div className="text-4xl">{player.avatar}</div>
                      <div className="flex-1">
                        <p className="font-bold text-white">{player.name}</p>
                        {player.id === 1 && (
                          <p className="text-sm text-white/60">Sen</p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-white">{player.score}</p>
                        <p className="text-sm text-white/60">puan</p>
                      </div>
                    </motion.div>
                  ))}
              </div>
            </div>

            {/* Game Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-white/10 rounded-xl p-4 text-center">
                <p className="text-white/60 text-sm mb-1">Toplam Tahmin</p>
                <p className="text-2xl font-bold text-white">{gameStats.totalGuesses}</p>
              </div>
              <div className="bg-white/10 rounded-xl p-4 text-center">
                <p className="text-white/60 text-sm mb-1">Doğru Tahmin</p>
                <p className="text-2xl font-bold text-green-400">{gameStats.correctGuesses}</p>
              </div>
              <div className="bg-white/10 rounded-xl p-4 text-center">
                <p className="text-white/60 text-sm mb-1">Ortalama Doğruluk</p>
                <p className="text-2xl font-bold text-white">{gameStats.averageAccuracy.toFixed(1)}%</p>
              </div>
              <div className="bg-white/10 rounded-xl p-4 text-center">
                <p className="text-white/60 text-sm mb-1">En Hızlı</p>
                <p className="text-2xl font-bold text-white">{gameStats.fastestTime}s</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4">
              <button
                onClick={resetGame}
                className="flex-1 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-2xl font-bold text-xl text-white transition-all transform hover:scale-105 shadow-2xl"
              >
                Tekrar Oyna
              </button>
              <button
                onClick={leaveRoom}
                className="flex-1 py-4 bg-white/10 hover:bg-white/20 rounded-2xl font-bold text-xl text-white transition-all"
              >
                Çıkış Yap
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    )
  }

  return null
}
      ...p, 
      score: 0, 
      ready: p.id === 1 ? false : true,
      streak: 0 
    })))
  }

  const leaveRoom = () => {
    playSound('lose')
    router.push('/')
  }

  // LOBBY STATE
  if (gameState === 'lobby') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
        </div>

        <div className="container mx-auto px-4 py-8 relative">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <button
              onClick={leaveRoom}
              className="flex items-center gap-2 text-white/80 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="font-medium">Çıkış</span>
            </button>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-white"
              >
                {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
              </button>
              <button className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-white">
                <Settings className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="max-w-5xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/10"
            >
              {/* Room Code Display */}
              <div className="text-center mb-8">
                <motion.div
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  className="inline-flex items-center gap-4 bg-gradient-to-r from-purple-500/20 to-pink-500/20 px-8 py-4 rounded-2xl border border-purple-500/30 mb-6"
                >
                  <Sparkles className="w-8 h-8 text-purple-400" />
                  <span className="text-4xl font-bold text-white tracking-wider">{roomCode}</span>
                  <Sparkles className="w-8 h-8 text-pink-400" />
                </motion.div>
                <h1 className="text-5xl font-bold text-white mb-3">Oyun Odası</h1>
                <p className="text-xl text-white/70">Hoş geldin, {username}!</p>
              </div>

              {/* Invite Section */}
              <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-2xl p-6 mb-8 border border-white/10">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-white mb-1 flex items-center gap-2">
                      <Users className="w-5 h-5" />
                      Arkadaşlarını Davet Et
                    </p>
                    <p className="text-sm text-white/60">Daha fazla oyuncu = daha fazla eğlence!</p>
                  </div>
                  <button
                    onClick={copyInviteLink}
                    className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-6 py-3 rounded-xl transition-all text-white font-medium"
                  >
                    {copied ? (
                      <>
                        <Check className="w-5 h-5 text-green-400" />
                        Kopyalandı
                      </>
                    ) : (
                      <>
                        <Copy className="w-5 h-5" />
                        Link Kopyala
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Players Grid */}
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Oyuncular ({players.length}/8)
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {players.map((player, index) => (
                    <motion.div
                      key={player.id}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.1 }}
                      className={`relative p-4 rounded-xl border-2 transition-all ${
                        player.id === 1 
                          ? 'bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-500/50' 
                          : 'bg-white/5 border-white/10'
                      }`}
                    >
                      {player.isHost && (
                        <div className="absolute -top-2 -right-2 bg-yellow-500 rounded-full p-1">
                          <Crown className="w-4 h-4 text-white" />
                        </div>
                      )}
                      <div className="text-4xl mb-2">{player.avatar}</div>
                      <p className="font-semibold text-white text-sm truncate">{player.name}</p>
                      <div className="flex items-center gap-1 mt-1">
                        {player.ready ? (
                          <span className="text-green-400 text-xs flex items-center gap-1">
                            <Check className="w-3 h-3" />
                            Hazır
                          </span>
                        ) : (
                          <span className="text-yellow-400 text-xs">Hazır değil</span>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Action Button */}
              <div className="flex justify-center">
                <button
                  onClick={startGame}
                  disabled={players.length < 1}
                  className="group relative px-12 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-2xl font-bold text-xl text-white transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-2xl"
                >
                  <div className="flex items-center gap-3">
                    <Play className="w-6 h-6" />
                    <span>Oyunu Başlat</span>
                    <Sparkles className="w-6 h-6 animate-pulse" />
                  </div>
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 blur-xl opacity-50 group-hover:opacity-75 transition-opacity" />
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    )
  }

  // COUNTDOWN STATE
  if (gameState === 'countdown') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>
        
        <motion.div
          key={countdown}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          className="relative"
        >
          <div className="text-[200px] font-bold text-white animate-pulse">
            {countdown}
          </div>
          <div className="text-4xl text-white/80 text-center">
            {countdown === 3 ? 'Hazır olun!' : countdown === 2 ? 'Hazır!' : 'Başla!'}
          </div>
        </motion.div>
      </div>
    )
  }

  // PLAYING STATE
  if (gameState === 'playing') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>

        <div className="container mx-auto px-4 py-6 relative">
          {/* Game Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="bg-white/10 px-4 py-2 rounded-xl">
                <span className="text-white/60 text-sm">Tur</span>
                <p className="text-white font-bold text-xl">{round}/{totalRounds}</p>
              </div>
              <div className="bg-white/10 px-4 py-2 rounded-xl">
                <span className="text-white/60 text-sm">Süre</span>
                <p className={`font-bold text-xl ${timeLeft <= 5 ? 'text-red-400 animate-pulse' : 'text-white'}`}>
                  {timeLeft}s
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 px-4 py-2 rounded-xl border border-purple-500/30">
                <span className="text-white/60 text-sm">Skor</span>
                <p className="text-white font-bold text-xl">{players[0]?.score || 0}</p>
              </div>
              <button
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-white"
              >
                {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Game Area */}
            <div className="lg:col-span-2">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/10"
              >
                {/* Product Display */}
                <AnimatePresence mode="wait">
                  {animationPhase === 'product' && currentProduct && (
                    <motion.div
                      key="product"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="text-center"
                    >
                      <div className="relative mb-6">
                        <div className="aspect-video bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-2xl flex items-center justify-center mb-4 border border-white/10 overflow-hidden">
                          {currentProduct.realImageUrl ? (
                            <img 
                              src={currentProduct.realImageUrl} 
                              alt={currentProduct.name}
                              className="w-full h-full object-contain p-4"
                              onError={(e) => {
                                // Fallback to emoji if image fails to load
                                e.currentTarget.style.display = 'none';
                                e.currentTarget.parentElement!.innerHTML = `<span class="text-8xl">${currentProduct.image}</span>`;
                              }}
                            />
                          ) : (
                            <span className="text-8xl">{currentProduct.image}</span>
                          )}
                        </div>
                        <div className="absolute top-2 right-2 bg-purple-500/30 px-3 py-1 rounded-full text-white text-sm backdrop-blur-sm">
                          {currentProduct.category}
                        </div>
                      </div>
                      
                      <h2 className="text-3xl font-bold text-white mb-2">{currentProduct.name}</h2>
                      <p className="text-white/60 mb-4">{currentProduct.brand} • {currentProduct.country}</p>
                      <p className="text-white/80 text-sm mb-6">{currentProduct.description}</p>
                    </motion.div>
                  )}

                  {animationPhase === 'guess' && currentProduct && (
                    <motion.div
                      key="guess"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-6"
                    >
                      <div className="text-center">
                        <div className="aspect-video bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-2xl flex items-center justify-center mb-4 border border-white/10 overflow-hidden">
                          {currentProduct.realImageUrl ? (
                            <img 
                              src={currentProduct.realImageUrl} 
                              alt={currentProduct.name}
                              className="w-full h-full object-contain p-4"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                                e.currentTarget.parentElement!.innerHTML = `<span class="text-8xl">${currentProduct.image}</span>`;
                              }}
                            />
                          ) : (
                            <span className="text-8xl">{currentProduct.image}</span>
                          )}
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-2">{currentProduct.name}</h2>
                        <p className="text-white/60">{currentProduct.brand}</p>
                      </div>

                      <div className="space-y-4">
                        <label className="text-white font-semibold text-lg block">
                          Fiyat Tahmininiz (₺)
                        </label>
                        <div className="relative">
                          <input
                            ref={inputRef}
                            type="number"
                            value={guess}
                            onChange={(e) => setGuess(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && submitGuess()}
                            placeholder="Fiyatı tahmin et..."
                            className="w-full px-6 py-4 bg-white/10 border-2 border-white/20 rounded-2xl text-white text-2xl font-bold text-center focus:border-purple-500 focus:outline-none transition-colors placeholder-white/30"
                          />
                          <div className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 text-sm">
                            ₺
                          </div>
                        </div>
                        
                        <button
                          onClick={submitGuess}
                          disabled={!guess}
                          className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-2xl font-bold text-xl text-white transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-2xl"
                        >
                          Tahmin Et
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </div>

            {/* Leaderboard */}
            <div className="lg:col-span-1">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl p-6 border border-white/10"
              >
                <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-yellow-400" />
                  Sıralama
                </h3>
                
                <div className="space-y-3">
                  {players
                    .sort((a, b) => b.score - a.score)
                    .map((player, index) => (
                      <motion.div
                        key={player.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className={`flex items-center gap-3 p-3 rounded-xl transition-all ${
                          player.id === 1 
                            ? 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30' 
                            : 'bg-white/5'
                        }`}
                      >
                        <div className="text-2xl font-bold text-white/60 w-6">
                          {index + 1}
                        </div>
                        <div className="text-3xl">{player.avatar}</div>
                        <div className="flex-1">
                          <p className="font-semibold text-white text-sm">{player.name}</p>
                          {player.streak && player.streak > 1 && (
                            <div className="flex items-center gap-1 text-orange-400 text-xs">
                              <Flame className="w-3 h-3" />
                              {player.streak} streak
                            </div>
                          )}
                        </div>
                        <div className="text-white font-bold">{player.score}</div>
                      </motion.div>
                    ))}
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ROUND END STATE
  if (gameState === 'round_end' && roundResult) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl w-full mx-4"
        >
          <div className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/10">
            {/* Result Header */}
            <div className="text-center mb-8">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="text-8xl mb-4"
              >
                {roundResult.emoji}
              </motion.div>
              <h2 className="text-4xl font-bold text-white mb-2">{roundResult.message}</h2>
              <p className="text-white/60">Tur {round} tamamlandı</p>
            </div>

            {/* Result Details */}
            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-white/10 rounded-2xl p-6 text-center">
                <p className="text-white/60 text-sm mb-2">Gerçek Fiyat</p>
                <p className="text-3xl font-bold text-white">₺{roundResult.actualPrice}</p>
              </div>
              <div className="bg-white/10 rounded-2xl p-6 text-center">
                <p className="text-white/60 text-sm mb-2">Tahmininiz</p>
                <p className="text-3xl font-bold text-white">₺{roundResult.userGuess}</p>
              </div>
              <div className="bg-white/10 rounded-2xl p-6 text-center">
                <p className="text-white/60 text-sm mb-2">Fark</p>
                <p className="text-3xl font-bold text-white">₺{roundResult.difference}</p>
              </div>
              <div className="bg-white/10 rounded-2xl p-6 text-center">
                <p className="text-white/60 text-sm mb-2">Kazanılan Puan</p>
                <p className="text-3xl font-bold text-green-400">+{roundResult.points}</p>
              </div>
            </div>

            {/* Accuracy Meter */}
            <div className="mb-8">
              <div className="flex justify-between text-sm text-white/60 mb-2">
                <span>Doğruluk</span>
                <span>{(100 - roundResult.percentageDiff).toFixed(1)}%</span>
              </div>
              <div className="h-4 bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${100 - roundResult.percentageDiff}%` }}
                  className={`h-full rounded-full ${
                    roundResult.percentageDiff <= 20 
                      ? 'bg-gradient-to-r from-green-500 to-emerald-500' 
                      : roundResult.percentageDiff <= 40 
                      ? 'bg-gradient-to-r from-yellow-500 to-orange-500' 
                      : 'bg-gradient-to-r from-red-500 to-pink-500'
                  }`}
                />
              </div>
            </div>

            {/* Action Button */}
            <button
              onClick={nextRound}
              className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-2xl font-bold text-xl text-white transition-all transform hover:scale-105 shadow-2xl"
            >
              {round < totalRounds ? 'Sonraki Tur' : 'Sonuçları Gör'}
            </button>
          </div>
        </motion.div>
      </div>
    )
  }

  // GAME END STATE
  if (gameState === 'game_end') {
    const winner = players.sort((a, b) => b.score - a.score)[0]
    const isWinner = winner.id === 1

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-yellow-500/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-3xl w-full mx-4"
        >
          <div className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/10">
            {/* Winner Announcement */}
            <div className="text-center mb-8">
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                className="text-8xl mb-4"
              >
                {isWinner ? '🏆' : '🎉'}
              </motion.div>
              <h2 className="text-5xl font-bold text-white mb-2">
                {isWinner ? 'Kazandın!' : 'Oyun Bitti!'}
              </h2>
              <p className="text-white/60 text-xl">
                {isWinner ? 'Mükemmel performans!' : `${winner.name} kazandı!`}
              </p>
            </div>

            {/* Final Leaderboard */}
            <div className="bg-white/10 rounded-2xl p-6 mb-8">
              <h3 className="text-2xl font-bold text-white mb-4 text-center">Final Sıralaması</h3>
              <div className="space-y-3">
                {players
                  .sort((a, b) => b.score - a.score)
                  .map((player, index) => (
                    <motion.div
                      key={player.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className={`flex items-center gap-4 p-4 rounded-xl ${
                        index === 0 
                          ? 'bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border-2 border-yellow-500/50' 
                          : index === 1 
                          ? 'bg-gradient-to-r from-gray-400/20 to-gray-500/20 border border-gray-400/30' 
                          : index === 2 
                          ? 'bg-gradient-to-r from-orange-600/20 to-orange-700/20 border border-orange-600/30' 
                          : 'bg-white/5'
                      }`}
                    >
                      <div className="text-3xl font-bold text-white/60 w-8">
                        {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : index + 1}
                      </div>
                      <div className="text-4xl">{player.avatar}</div>
                      <div className="flex-1">
                        <p className="font-bold text-white">{player.name}</p>
                        {player.id === 1 && (
                          <p className="text-sm text-white/60">Sen</p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-white">{player.score}</p>
                        <p className="text-sm text-white/60">puan</p>
                      </div>
                    </motion.div>
                  ))}
              </div>
            </div>

            {/* Game Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-white/10 rounded-xl p-4 text-center">
                <p className="text-white/60 text-sm mb-1">Toplam Tahmin</p>
                <p className="text-2xl font-bold text-white">{gameStats.totalGuesses}</p>
              </div>
              <div className="bg-white/10 rounded-xl p-4 text-center">
                <p className="text-white/60 text-sm mb-1">Doğru Tahmin</p>
                <p className="text-2xl font-bold text-green-400">{gameStats.correctGuesses}</p>
              </div>
              <div className="bg-white/10 rounded-xl p-4 text-center">
                <p className="text-white/60 text-sm mb-1">Ortalama Doğruluk</p>
                <p className="text-2xl font-bold text-white">{gameStats.averageAccuracy.toFixed(1)}%</p>
              </div>
              <div className="bg-white/10 rounded-xl p-4 text-center">
                <p className="text-white/60 text-sm mb-1">En Hızlı</p>
                <p className="text-2xl font-bold text-white">{gameStats.fastestTime}s</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4">
              <button
                onClick={resetGame}
                className="flex-1 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-2xl font-bold text-xl text-white transition-all transform hover:scale-105 shadow-2xl"
              >
                Tekrar Oyna
              </button>
              <button
                onClick={leaveRoom}
                className="flex-1 py-4 bg-white/10 hover:bg-white/20 rounded-2xl font-bold text-xl text-white transition-all"
              >
                Çıkış Yap
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    )
  }

  return null
}
      totalGuesses: prev.totalGuesses + 1,
      correctGuesses: prev.correctGuesses + (percentageDiff <= 20 ? 1 : 0),
      averageAccuracy: ((prev.averageAccuracy * prev.totalGuesses) + (100 - percentageDiff)) / (prev.totalGuesses + 1),
      fastestTime: Math.min(prev.fastestTime, 30 - timeLeft)
    }))

    setShowResults(true)
    setGameState('round_end')
    setAnimationPhase('result')
  }

  const nextRound = () => {
    setShowResults(false)
    setGuess('')
    setRoundResult(null)
    
    if (round < totalRounds) {
      setRound(prev => prev + 1)
      setCurrentProduct(gameProducts[round])
      setTimeLeft(currentMode.timePerRound)
      setGameState('playing')
      setAnimationPhase('product')
      setTimeout(() => {
        setAnimationPhase('guess')
        inputRef.current?.focus()
      }, 1000)
    } else {
      setGameState('game_end')
      playSound('win')
    }
  }

  const copyInviteLink = () => {
    if (!roomCode) return
    const link = `${window.location.origin}/game/${roomCode}?username=${encodeURIComponent(username)}`
    navigator.clipboard.writeText(link)
      .then(() => {
        setCopied(true)
        toast.success('Davet linki kopyalandı!')
        setTimeout(() => setCopied(false), 2000)
      })
      .catch(() => {
        toast.error('Kopyalama başarısız')
      })
  }

  const resetGame = () => {
    setGameState('lobby')
    setRound(1)
    setTimeLeft(currentMode.timePerRound)
    setTotalRounds(currentMode.rounds)
    setGuess('')
    setCurrentProduct(null)
    setRoundResult(null)
    setShowResults(false)
    setCountdown(3)
    setAnimationPhase('enter')
    setGameStats({
      totalGuesses: 0,
      correctGuesses: 0,
      averageAccuracy: 0,
      fastestTime: currentMode.timePerRound
    })
    setPlayers(prev => prev.map(p => ({ 
      ...p, 
      score: 0, 
      ready: p.id === 1 ? false : true,
      streak: 0 
    })))
  }

  const leaveRoom = () => {
    playSound('lose')
    router.push('/')
  }

  // LOBBY STATE
  if (gameState === 'lobby') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
        </div>

        <div className="container mx-auto px-4 py-8 relative">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <button
              onClick={leaveRoom}
              className="flex items-center gap-2 text-white/80 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="font-medium">Çıkış</span>
            </button>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-white"
              >
                {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
              </button>
              <button className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-white">
                <Settings className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="max-w-5xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/10"
            >
              {/* Room Code Display */}
              <div className="text-center mb-8">
                <motion.div
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  className="inline-flex items-center gap-4 bg-gradient-to-r from-purple-500/20 to-pink-500/20 px-8 py-4 rounded-2xl border border-purple-500/30 mb-6"
                >
                  <Sparkles className="w-8 h-8 text-purple-400" />
                  <span className="text-4xl font-bold text-white tracking-wider">{roomCode}</span>
                  <Sparkles className="w-8 h-8 text-pink-400" />
                </motion.div>
                <h1 className="text-5xl font-bold text-white mb-3">Oyun Odası</h1>
                <p className="text-xl text-white/70">Hoş geldin, {username}!</p>
              </div>

              {/* Invite Section */}
              <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-2xl p-6 mb-8 border border-white/10">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-white mb-1 flex items-center gap-2">
                      <Users className="w-5 h-5" />
                      Arkadaşlarını Davet Et
                    </p>
                    <p className="text-sm text-white/60">Daha fazla oyuncu = daha fazla eğlence!</p>
                  </div>
                  <button
                    onClick={copyInviteLink}
                    className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-6 py-3 rounded-xl transition-all text-white font-medium"
                  >
                    {copied ? (
                      <>
                        <Check className="w-5 h-5 text-green-400" />
                        Kopyalandı
                      </>
                    ) : (
                      <>
                        <Copy className="w-5 h-5" />
                        Link Kopyala
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Players Grid */}
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Oyuncular ({players.length}/8)
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {players.map((player, index) => (
                    <motion.div
                      key={player.id}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.1 }}
                      className={`relative p-4 rounded-xl border-2 transition-all ${
                        player.id === 1 
                          ? 'bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-500/50' 
                          : 'bg-white/5 border-white/10'
                      }`}
                    >
                      {player.isHost && (
                        <div className="absolute -top-2 -right-2 bg-yellow-500 rounded-full p-1">
                          <Crown className="w-4 h-4 text-white" />
                        </div>
                      )}
                      <div className="text-4xl mb-2">{player.avatar}</div>
                      <p className="font-semibold text-white text-sm truncate">{player.name}</p>
                      <div className="flex items-center gap-1 mt-1">
                        {player.ready ? (
                          <span className="text-green-400 text-xs flex items-center gap-1">
                            <Check className="w-3 h-3" />
                            Hazır
                          </span>
                        ) : (
                          <span className="text-yellow-400 text-xs">Hazır değil</span>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Action Button */}
              <div className="flex justify-center">
                <button
                  onClick={startGame}
                  disabled={players.length < 1}
                  className="group relative px-12 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-2xl font-bold text-xl text-white transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-2xl"
                >
                  <div className="flex items-center gap-3">
                    <Play className="w-6 h-6" />
                    <span>Oyunu Başlat</span>
                    <Sparkles className="w-6 h-6 animate-pulse" />
                  </div>
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 blur-xl opacity-50 group-hover:opacity-75 transition-opacity" />
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    )
  }

  // COUNTDOWN STATE
  if (gameState === 'countdown') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>
        
        <motion.div
          key={countdown}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          className="relative"
        >
          <div className="text-[200px] font-bold text-white animate-pulse">
            {countdown}
          </div>
          <div className="text-4xl text-white/80 text-center">
            {countdown === 3 ? 'Hazır olun!' : countdown === 2 ? 'Hazır!' : 'Başla!'}
          </div>
        </motion.div>
      </div>
    )
  }

  // PLAYING STATE
  if (gameState === 'playing') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>

        <div className="container mx-auto px-4 py-6 relative">
          {/* Game Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="bg-white/10 px-4 py-2 rounded-xl">
                <span className="text-white/60 text-sm">Tur</span>
                <p className="text-white font-bold text-xl">{round}/{totalRounds}</p>
              </div>
              <div className="bg-white/10 px-4 py-2 rounded-xl">
                <span className="text-white/60 text-sm">Süre</span>
                <p className={`font-bold text-xl ${timeLeft <= 5 ? 'text-red-400 animate-pulse' : 'text-white'}`}>
                  {timeLeft}s
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 px-4 py-2 rounded-xl border border-purple-500/30">
                <span className="text-white/60 text-sm">Skor</span>
                <p className="text-white font-bold text-xl">{players[0]?.score || 0}</p>
              </div>
              <button
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-white"
              >
                {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Game Area */}
            <div className="lg:col-span-2">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/10"
              >
                {/* Product Display */}
                <AnimatePresence mode="wait">
                  {animationPhase === 'product' && currentProduct && (
                    <motion.div
                      key="product"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="text-center"
                    >
                      <div className="relative mb-6">
                        <div className="aspect-video bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-2xl flex items-center justify-center mb-4 border border-white/10 overflow-hidden">
                          {currentProduct.realImageUrl ? (
                            <img 
                              src={currentProduct.realImageUrl} 
                              alt={currentProduct.name}
                              className="w-full h-full object-contain p-4"
                              onError={(e) => {
                                // Fallback to emoji if image fails to load
                                e.currentTarget.style.display = 'none';
                                e.currentTarget.parentElement!.innerHTML = `<span class="text-8xl">${currentProduct.image}</span>`;
                              }}
                            />
                          ) : (
                            <span className="text-8xl">{currentProduct.image}</span>
                          )}
                        </div>
                        <div className="absolute top-2 right-2 bg-purple-500/30 px-3 py-1 rounded-full text-white text-sm backdrop-blur-sm">
                          {currentProduct.category}
                        </div>
                      </div>
                      
                      <h2 className="text-3xl font-bold text-white mb-2">{currentProduct.name}</h2>
                      <p className="text-white/60 mb-4">{currentProduct.brand} • {currentProduct.country}</p>
                      <p className="text-white/80 text-sm mb-6">{currentProduct.description}</p>
                    </motion.div>
                  )}

                  {animationPhase === 'guess' && currentProduct && (
                    <motion.div
                      key="guess"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-6"
                    >
                      <div className="text-center">
                        <div className="aspect-video bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-2xl flex items-center justify-center mb-4 border border-white/10 overflow-hidden">
                          {currentProduct.realImageUrl ? (
                            <img 
                              src={currentProduct.realImageUrl} 
                              alt={currentProduct.name}
                              className="w-full h-full object-contain p-4"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                                e.currentTarget.parentElement!.innerHTML = `<span class="text-8xl">${currentProduct.image}</span>`;
                              }}
                            />
                          ) : (
                            <span className="text-8xl">{currentProduct.image}</span>
                          )}
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-2">{currentProduct.name}</h2>
                        <p className="text-white/60">{currentProduct.brand}</p>
                      </div>

                      <div className="space-y-4">
                        <label className="text-white font-semibold text-lg block">
                          Fiyat Tahmininiz (₺)
                        </label>
                        <div className="relative">
                          <input
                            ref={inputRef}
                            type="number"
                            value={guess}
                            onChange={(e) => setGuess(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && submitGuess()}
                            placeholder="Fiyatı tahmin et..."
                            className="w-full px-6 py-4 bg-white/10 border-2 border-white/20 rounded-2xl text-white text-2xl font-bold text-center focus:border-purple-500 focus:outline-none transition-colors placeholder-white/30"
                          />
                          <div className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 text-sm">
                            ₺
                          </div>
                        </div>
                        
                        <button
                          onClick={submitGuess}
                          disabled={!guess}
                          className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-2xl font-bold text-xl text-white transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-2xl"
                        >
                          Tahmin Et
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </div>

            {/* Leaderboard */}
            <div className="lg:col-span-1">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl p-6 border border-white/10"
              >
                <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-yellow-400" />
                  Sıralama
                </h3>
                
                <div className="space-y-3">
                  {players
                    .sort((a, b) => b.score - a.score)
                    .map((player, index) => (
                      <motion.div
                        key={player.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className={`flex items-center gap-3 p-3 rounded-xl transition-all ${
                          player.id === 1 
                            ? 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30' 
                            : 'bg-white/5'
                        }`}
                      >
                        <div className="text-2xl font-bold text-white/60 w-6">
                          {index + 1}
                        </div>
                        <div className="text-3xl">{player.avatar}</div>
                        <div className="flex-1">
                          <p className="font-semibold text-white text-sm">{player.name}</p>
                          {player.streak && player.streak > 1 && (
                            <div className="flex items-center gap-1 text-orange-400 text-xs">
                              <Flame className="w-3 h-3" />
                              {player.streak} streak
                            </div>
                          )}
                        </div>
                        <div className="text-white font-bold">{player.score}</div>
                      </motion.div>
                    ))}
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ROUND END STATE
  if (gameState === 'round_end' && roundResult) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl w-full mx-4"
        >
          <div className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/10">
            {/* Result Header */}
            <div className="text-center mb-8">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="text-8xl mb-4"
              >
                {roundResult.emoji}
              </motion.div>
              <h2 className="text-4xl font-bold text-white mb-2">{roundResult.message}</h2>
              <p className="text-white/60">Tur {round} tamamlandı</p>
            </div>

            {/* Result Details */}
            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-white/10 rounded-2xl p-6 text-center">
                <p className="text-white/60 text-sm mb-2">Gerçek Fiyat</p>
                <p className="text-3xl font-bold text-white">₺{roundResult.actualPrice}</p>
              </div>
              <div className="bg-white/10 rounded-2xl p-6 text-center">
                <p className="text-white/60 text-sm mb-2">Tahmininiz</p>
                <p className="text-3xl font-bold text-white">₺{roundResult.userGuess}</p>
              </div>
              <div className="bg-white/10 rounded-2xl p-6 text-center">
                <p className="text-white/60 text-sm mb-2">Fark</p>
                <p className="text-3xl font-bold text-white">₺{roundResult.difference}</p>
              </div>
              <div className="bg-white/10 rounded-2xl p-6 text-center">
                <p className="text-white/60 text-sm mb-2">Kazanılan Puan</p>
                <p className="text-3xl font-bold text-green-400">+{roundResult.points}</p>
              </div>
            </div>

            {/* Accuracy Meter */}
            <div className="mb-8">
              <div className="flex justify-between text-sm text-white/60 mb-2">
                <span>Doğruluk</span>
                <span>{(100 - roundResult.percentageDiff).toFixed(1)}%</span>
              </div>
              <div className="h-4 bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${100 - roundResult.percentageDiff}%` }}
                  className={`h-full rounded-full ${
                    roundResult.percentageDiff <= 20 
                      ? 'bg-gradient-to-r from-green-500 to-emerald-500' 
                      : roundResult.percentageDiff <= 40 
                      ? 'bg-gradient-to-r from-yellow-500 to-orange-500' 
                      : 'bg-gradient-to-r from-red-500 to-pink-500'
                  }`}
                />
              </div>
            </div>

            {/* Action Button */}
            <button
              onClick={nextRound}
              className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-2xl font-bold text-xl text-white transition-all transform hover:scale-105 shadow-2xl"
            >
              {round < totalRounds ? 'Sonraki Tur' : 'Sonuçları Gör'}
            </button>
          </div>
        </motion.div>
      </div>
    )
  }

  // GAME END STATE
  if (gameState === 'game_end') {
    const winner = players.sort((a, b) => b.score - a.score)[0]
    const isWinner = winner.id === 1

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-yellow-500/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-3xl w-full mx-4"
        >
          <div className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/10">
            {/* Winner Announcement */}
            <div className="text-center mb-8">
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                className="text-8xl mb-4"
              >
                {isWinner ? '🏆' : '🎉'}
              </motion.div>
              <h2 className="text-5xl font-bold text-white mb-2">
                {isWinner ? 'Kazandın!' : 'Oyun Bitti!'}
              </h2>
              <p className="text-white/60 text-xl">
                {isWinner ? 'Mükemmel performans!' : `${winner.name} kazandı!`}
              </p>
            </div>

            {/* Final Leaderboard */}
            <div className="bg-white/10 rounded-2xl p-6 mb-8">
              <h3 className="text-2xl font-bold text-white mb-4 text-center">Final Sıralaması</h3>
              <div className="space-y-3">
                {players
                  .sort((a, b) => b.score - a.score)
                  .map((player, index) => (
                    <motion.div
                      key={player.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className={`flex items-center gap-4 p-4 rounded-xl ${
                        index === 0 
                          ? 'bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border-2 border-yellow-500/50' 
                          : index === 1 
                          ? 'bg-gradient-to-r from-gray-400/20 to-gray-500/20 border border-gray-400/30' 
                          : index === 2 
                          ? 'bg-gradient-to-r from-orange-600/20 to-orange-700/20 border border-orange-600/30' 
                          : 'bg-white/5'
                      }`}
                    >
                      <div className="text-3xl font-bold text-white/60 w-8">
                        {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : index + 1}
                      </div>
                      <div className="text-4xl">{player.avatar}</div>
                      <div className="flex-1">
                        <p className="font-bold text-white">{player.name}</p>
                        {player.id === 1 && (
                          <p className="text-sm text-white/60">Sen</p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-white">{player.score}</p>
                        <p className="text-sm text-white/60">puan</p>
                      </div>
                    </motion.div>
                  ))}
              </div>
            </div>

            {/* Game Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-white/10 rounded-xl p-4 text-center">
                <p className="text-white/60 text-sm mb-1">Toplam Tahmin</p>
                <p className="text-2xl font-bold text-white">{gameStats.totalGuesses}</p>
              </div>
              <div className="bg-white/10 rounded-xl p-4 text-center">
                <p className="text-white/60 text-sm mb-1">Doğru Tahmin</p>
                <p className="text-2xl font-bold text-green-400">{gameStats.correctGuesses}</p>
              </div>
              <div className="bg-white/10 rounded-xl p-4 text-center">
                <p className="text-white/60 text-sm mb-1">Ortalama Doğruluk</p>
                <p className="text-2xl font-bold text-white">{gameStats.averageAccuracy.toFixed(1)}%</p>
              </div>
              <div className="bg-white/10 rounded-xl p-4 text-center">
                <p className="text-white/60 text-sm mb-1">En Hızlı</p>
                <p className="text-2xl font-bold text-white">{gameStats.fastestTime}s</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4">
              <button
                onClick={resetGame}
                className="flex-1 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-2xl font-bold text-xl text-white transition-all transform hover:scale-105 shadow-2xl"
              >
                Tekrar Oyna
              </button>
              <button
                onClick={leaveRoom}
                className="flex-1 py-4 bg-white/10 hover:bg-white/20 rounded-2xl font-bold text-xl text-white transition-all"
              >
                Çıkış Yap
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    )
  }

  return null
}

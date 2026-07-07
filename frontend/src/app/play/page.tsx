'use client'

import { PremiumNavbar } from '@/components/navigation/premium-navbar'
import { EnhancedButton } from '@/components/ui/enhanced-button'
import { AdBanner } from '@/components/ads/google-ads'
import { motion } from 'framer-motion'
import { useLanguage } from '@/contexts/language-context'
import { useRouter } from 'next/navigation'
import { 
  Plus, 
  Users, 
  Clock,
  Gamepad2,
  Trophy,
  Zap,
  Star
} from 'lucide-react'
import { useState, useEffect } from 'react'
import api from '@/lib/api'

interface ActiveRoom {
  id: string
  name: string
  roomCode: string
  mode: string
  playersCount: number
  maxPlayers: number
  createdAt: string
}

const gameModes = [
  { 
    id: 'classic', 
    name: 'Classic', 
    description: 'Standart oyun modu',
    icon: Gamepad2,
    color: 'from-blue-500 to-cyan-500',
    players: '2-8',
    time: '10dk'
  },
  { 
    id: 'ranked', 
    name: 'Ranked', 
    description: 'Rekabetçi maçlar',
    icon: Trophy,
    color: 'from-yellow-500 to-orange-500',
    players: '2-8',
    time: '15dk'
  },
  { 
    id: 'quick', 
    name: 'Quick Match', 
    description: 'Hızlı eşleşme',
    icon: Zap,
    color: 'from-green-500 to-emerald-500',
    players: '2-4',
    time: '5dk'
  },
  { 
    id: 'tournament', 
    name: 'Tournament', 
    description: 'Turnuva modu',
    icon: Star,
    color: 'from-red-500 to-pink-500',
    players: '8-16',
    time: '30dk'
  },
]

export default function PlayPage() {
  const { t } = useLanguage()
  const router = useRouter()
  const [activeRooms, setActiveRooms] = useState<ActiveRoom[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchActiveRooms = async () => {
      try {
        const response = await api.get('/games/active')
        setActiveRooms(response.data)
      } catch (error) {
        console.error('Failed to fetch active rooms:', error)
        setActiveRooms([])
      } finally {
        setLoading(false)
      }
    }

    fetchActiveRooms()
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-bg-primary via-bg-secondary to-bg-tertiary">
      <PremiumNavbar />
          
          <div className="container-custom max-w-6xl pt-24 pb-12">
            {/* Header */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-12"
            >
              <h1 className="text-h3 gradient-text mb-4">Oyna</h1>
              <p className="text-text-secondary">Aktif odalara katıl veya yeni bir oda oluştur</p>
            </motion.div>

            {/* Active Rooms */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-12"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-h3 gradient-text">Aktif Odalar</h2>
                <EnhancedButton
                  onClick={() => router.push('/room/create')}
                  variant="primary"
                  size="sm"
                  icon={<Plus className="w-4 h-4" />}
                  iconPosition="left"
                >
                  Yeni Oda
                </EnhancedButton>
              </div>

              {loading ? (
                <div className="text-center py-8 text-text-tertiary">
                  <div className="w-8 h-8 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto mb-4" />
                  <p>Odalar yükleniyor...</p>
                </div>
              ) : activeRooms.length === 0 ? (
                <div className="text-center py-12 text-text-tertiary">
                  <Users className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p className="text-lg mb-2">Aktif oda bulunamadı</p>
                  <p className="text-sm">Yeni bir oda oluşturarak başlayabilirsiniz</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {activeRooms.map((room, index) => (
                    <motion.div
                      key={room.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      whileHover={{ scale: 1.02, y: -4 }}
                      className="glass-card rounded-xl p-4 group relative overflow-hidden"
                    >
                      <div className="absolute inset-0 bg-gradient-to-br from-purple-600/20 to-pink-600/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="relative z-10">
                        <div className="flex items-center justify-between mb-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-white font-bold">
                            {room.playersCount}
                          </div>
                          <div className="flex items-center gap-2 text-sm text-green-400">
                            <Clock className="w-4 h-4" />
                            <span>{new Date(room.createdAt).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                        </div>
                        <h3 className="font-semibold text-white mb-1">{room.name}</h3>
                        <p className="text-sm text-text-tertiary mb-3">{room.mode} • {room.playersCount}/{room.maxPlayers} oyuncu</p>
                        <EnhancedButton
                          onClick={() => router.push(`/game/${room.roomCode}`)}
                          variant="primary"
                          size="sm"
                          className="w-full"
                        >
                          Katıl
                        </EnhancedButton>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>

            {/* Game Modes */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mb-12"
            >
              <h2 className="text-h3 gradient-text mb-6">Oyun Modları</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {gameModes.map((mode, index) => {
                  const Icon = mode.icon
                  return (
                    <motion.div
                      key={mode.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 + index * 0.1 }}
                      whileHover={{ scale: 1.05, y: -4 }}
                      onClick={() => router.push(`/room/create?mode=${mode.id}`)}
                      className="glass-card rounded-xl p-4 cursor-pointer group relative overflow-hidden"
                    >
                      <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${mode.color} flex items-center justify-center mb-3 group-hover:shadow-glow transition-all`}>
                        <Icon className="w-8 h-8 text-white" />
                      </div>
                      <h3 className="font-semibold text-white mb-1">{mode.name}</h3>
                      <p className="text-sm text-text-tertiary mb-2">{mode.description}</p>
                      <div className="flex items-center justify-between text-xs text-text-tertiary">
                        <span>{mode.players}</span>
                        <span>{mode.time}</span>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </motion.div>

            {/* Ad Banner */}
            <div className="container-custom">
              <AdBanner position="bottom" />
            </div>
          </div>
        </div>
  )
}            <div className="container-custom">
              <AdBanner position="bottom" />
            </div>
          </div>
        </div>
  )
}            {/* Ad Banner */}
            <div className="container-custom">
              <AdBanner position="bottom" />
            </div>
          </div>
        </div>
  )
}            {/* Ad Banner */}
            <div className="container-custom">
              <AdBanner position="bottom" />
            </div>
          </div>
        </div>
  )
}              <AdBanner position="bottom" />
            </div>
          </div>
        </div>
  )
}              <AdBanner position="bottom" />
            </div>
          </div>
        </div>
  )
}}          </div>
        </div>
  )
}              </div>
            </motion.div>
          </div>
        </div>
  )
}              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mt-12"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-h3 gradient-text">Aktif Odalar</h2>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Oda ara..."
                      className="input-base pl-10 w-64"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                {activeRooms.length === 0 ? (
                  <div className="text-center py-8 text-text-tertiary">
                    <p>Aktif oda bulunamadı</p>
                    <p className="text-sm mt-2">Yeni bir oda oluşturarak başlayabilirsiniz</p>
                  </div>
                ) : (
                  activeRooms.map((room, index) => (
                    <motion.div
                      key={room.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 + index * 0.1 }}
                      whileHover={{ scale: 1.02 }}
                      onClick={() => router.push(`/game/${room.roomCode}`)}
                      className="glass-card rounded-xl p-4 flex items-center gap-4 cursor-pointer"
                    >
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-pink-500 flex items-center justify-center text-white font-bold">
                        {room.playersCount}
                      </div>
                      
                      <div className="flex-1">
                        <p className="font-semibold">{room.name}</p>
                        <p className="text-sm text-text-tertiary">{room.mode} • {room.playersCount}/{room.maxPlayers} players</p>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 text-sm text-text-tertiary">
                          <Users className="w-4 h-4" />
                          <span>{room.playersCount}/{room.maxPlayers}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-green-400">
                          <Clock className="w-4 h-4" />
                          <span>{new Date(room.createdAt).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>

                    <EnhancedButton
                      onClick={() => router.push(`/game/${room.roomCode}`)}
                      variant="primary"
                      size="sm"
                    >
                      Katıl
                    </EnhancedButton>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
  )
}              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mt-12"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-h3 gradient-text">Aktif Odalar</h2>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Oda ara..."
                      className="input-base pl-10 w-64"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                {activeRooms.length === 0 ? (
                  <div className="text-center py-8 text-text-tertiary">
                    <p>Aktif oda bulunamadı</p>
                    <p className="text-sm mt-2">Yeni bir oda oluşturarak başlayabilirsiniz</p>
                  </div>
                ) : (
                  activeRooms.map((room, index) => (
                    <motion.div
                      key={room.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 + index * 0.1 }}
                      whileHover={{ scale: 1.02 }}
                      onClick={() => router.push(`/game/${room.roomCode}`)}
                      className="glass-card rounded-xl p-4 flex items-center gap-4 cursor-pointer"
                    >
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-pink-500 flex items-center justify-center text-white font-bold">
                        {room.playersCount}
                      </div>
                      
                      <div className="flex-1">
                        <p className="font-semibold">{room.name}</p>
                        <p className="text-sm text-text-tertiary">{room.mode} • {room.playersCount}/{room.maxPlayers} players</p>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 text-sm text-text-tertiary">
                          <Users className="w-4 h-4" />
                          <span>{room.playersCount}/{room.maxPlayers}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-green-400">
                          <Clock className="w-4 h-4" />
                          <span>{new Date(room.createdAt).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>

                    <EnhancedButton
                      onClick={() => router.push(`/game/${room.roomCode}`)}
                      variant="primary"
                      size="sm"
                    >
                      Katıl
                    </EnhancedButton>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
  )
}            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mt-12"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-h3 gradient-text">Aktif Odalar</h2>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Oda ara..."
                      className="input-base pl-10 w-64"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                {activeRooms.length === 0 ? (
                  <div className="text-center py-8 text-text-tertiary">
                    <p>Aktif oda bulunamadı</p>
                    <p className="text-sm mt-2">Yeni bir oda oluşturarak başlayabilirsiniz</p>
                  </div>
                ) : (
                  activeRooms.map((room, index) => (
                    <motion.div
                      key={room.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 + index * 0.1 }}
                      whileHover={{ scale: 1.02 }}
                      onClick={() => router.push(`/game/${room.roomCode}`)}
                      className="glass-card rounded-xl p-4 flex items-center gap-4 cursor-pointer"
                    >
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-pink-500 flex items-center justify-center text-white font-bold">
                        {room.playersCount}
                      </div>
                      
                      <div className="flex-1">
                        <p className="font-semibold">{room.name}</p>
                        <p className="text-sm text-text-tertiary">{room.mode} • {room.playersCount}/{room.maxPlayers} players</p>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 text-sm text-text-tertiary">
                          <Users className="w-4 h-4" />
                          <span>{room.playersCount}/{room.maxPlayers}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-green-400">
                          <Clock className="w-4 h-4" />
                          <span>{new Date(room.createdAt).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>

                    <EnhancedButton
                      onClick={() => router.push(`/game/${room.roomCode}`)}
                      variant="primary"
                      size="sm"
                    >
                      Katıl
                    </EnhancedButton>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
  )
}            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mt-12"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-h3 gradient-text">Aktif Odalar</h2>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Oda ara..."
                      className="input-base pl-10 w-64"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                {activeRooms.length === 0 ? (
                  <div className="text-center py-8 text-text-tertiary">
                    <p>Aktif oda bulunamadı</p>
                    <p className="text-sm mt-2">Yeni bir oda oluşturarak başlayabilirsiniz</p>
                  </div>
                ) : (
                  activeRooms.map((room, index) => (
                    <motion.div
                      key={room.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 + index * 0.1 }}
                      whileHover={{ scale: 1.02 }}
                      onClick={() => router.push(`/game/${room.roomCode}`)}
                      className="glass-card rounded-xl p-4 flex items-center gap-4 cursor-pointer"
                    >
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-pink-500 flex items-center justify-center text-white font-bold">
                        {room.playersCount}
                      </div>
                      
                      <div className="flex-1">
                        <p className="font-semibold">{room.name}</p>
                        <p className="text-sm text-text-tertiary">{room.mode} • {room.playersCount}/{room.maxPlayers} players</p>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 text-sm text-text-tertiary">
                          <Users className="w-4 h-4" />
                          <span>{room.playersCount}/{room.maxPlayers}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-green-400">
                          <Clock className="w-4 h-4" />
                        <span>5dk</span>
                      </div>
                    </div>

                    <EnhancedButton
                      onClick={() => router.push(`/game/${room.roomCode}`)}
                      variant="primary"
                      size="sm"
                    >
                      Katıl
                    </EnhancedButton>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
  )
}            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mt-12"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-h3 gradient-text">Aktif Odalar</h2>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Oda ara..."
                      className="input-base pl-10 w-64"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                {activeRooms.length === 0 ? (
                  <div className="text-center py-8 text-text-tertiary">
                    <p>Aktif oda bulunamadı</p>
                    <p className="text-sm mt-2">Yeni bir oda oluşturarak başlayabilirsiniz</p>
                  </div>
                ) : (
                  activeRooms.map((room, index) => (
                    <motion.div
                      key={room.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 + index * 0.1 }}
                      whileHover={{ scale: 1.02 }}
                      onClick={() => router.push(`/game/${room.roomCode}`)}
                      className="glass-card rounded-xl p-4 flex items-center gap-4 cursor-pointer"
                    >
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-pink-500 flex items-center justify-center text-white font-bold">
                        {room.playersCount}
                      </div>
                      
                      <div className="flex-1">
                        <p className="font-semibold">{room.name}</p>
                        <p className="text-sm text-text-tertiary">{room.mode} • {room.playersCount}/{room.maxPlayers} players</p>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 text-sm text-text-tertiary">
                          <Users className="w-4 h-4" />
                          <span>{room.playersCount}/{room.maxPlayers}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-green-400">
                          <Clock className="w-4 h-4" />
                        <span>5dk</span>
                      </div>
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="btn-base px-4 py-2"
                    >
                      Katıl
                    </motion.button>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
  )
}              })}
            </motion.div>

            {/* Ad Banner */}
            <div className="container-custom">
              <AdBanner position="bottom" />
            </div>

            {/* Active Rooms */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mt-12"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-h3 gradient-text">Aktif Odalar</h2>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Oda ara..."
                      className="input-base pl-10 w-64"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                {activeRooms.length === 0 ? (
                  <div className="text-center py-8 text-text-tertiary">
                    <p>Aktif oda bulunamadı</p>
                    <p className="text-sm mt-2">Yeni bir oda oluşturarak başlayabilirsiniz</p>
                  </div>
                ) : (
                  activeRooms.map((room, index) => (
                    <motion.div
                      key={room.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 + index * 0.1 }}
                      whileHover={{ scale: 1.02 }}
                      onClick={() => router.push(`/game/${room.roomCode}`)}
                      className="glass-card rounded-xl p-4 flex items-center gap-4 cursor-pointer"
                    >
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-pink-500 flex items-center justify-center text-white font-bold">
                        {room.playersCount}
                      </div>
                      
                      <div className="flex-1">
                        <p className="font-semibold">{room.name}</p>
                        <p className="text-sm text-text-tertiary">{room.mode} • {room.playersCount}/{room.maxPlayers} players</p>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 text-sm text-text-tertiary">
                          <Users className="w-4 h-4" />
                          <span>{room.playersCount}/{room.maxPlayers}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-green-400">
                          <Clock className="w-4 h-4" />
                        <span>5dk</span>
                      </div>
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="btn-base px-4 py-2"
                    >
                      Katıl
                    </motion.button>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
  )
}                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Oda ara..."
                      className="input-base pl-10 w-64"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                {activeRooms.length === 0 ? (
                  <div className="text-center py-8 text-text-tertiary">
                    <p>Aktif oda bulunamadı</p>
                    <p className="text-sm mt-2">Yeni bir oda oluşturarak başlayabilirsiniz</p>
                  </div>
                ) : (
                  activeRooms.map((room, index) => (
                    <motion.div
                      key={room.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 + index * 0.1 }}
                      whileHover={{ scale: 1.02 }}
                      onClick={() => router.push(`/game/${room.roomCode}`)}
                      className="glass-card rounded-xl p-4 flex items-center gap-4 cursor-pointer"
                    >
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-pink-500 flex items-center justify-center text-white font-bold">
                        {room.playersCount}
                      </div>
                      
                      <div className="flex-1">
                        <p className="font-semibold">{room.name}</p>
                        <p className="text-sm text-text-tertiary">{room.mode} • {room.playersCount}/{room.maxPlayers} players</p>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 text-sm text-text-tertiary">
                          <Users className="w-4 h-4" />
                          <span>{room.playersCount}/{room.maxPlayers}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-green-400">
                          <Clock className="w-4 h-4" />
                        <span>5dk</span>
                      </div>
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="btn-base px-4 py-2"
                    >
                      Katıl
                    </motion.button>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
  )
}                {activeRooms.length === 0 ? (
                  <div className="text-center py-8 text-text-tertiary">
                    <p>Aktif oda bulunamadı</p>
                    <p className="text-sm mt-2">Yeni bir oda oluşturarak başlayabilirsiniz</p>
                  </div>
                ) : (
                  activeRooms.map((room, index) => (
                    <motion.div
                      key={room.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 + index * 0.1 }}
                      whileHover={{ scale: 1.02 }}
                      onClick={() => router.push(`/game/${room.roomCode}`)}
                      className="glass-card rounded-xl p-4 flex items-center gap-4 cursor-pointer"
                    >
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-pink-500 flex items-center justify-center text-white font-bold">
                        {room.playersCount}
                      </div>
                      
                      <div className="flex-1">
                        <p className="font-semibold">{room.name}</p>
                        <p className="text-sm text-text-tertiary">{room.mode} • {room.playersCount}/{room.maxPlayers} players</p>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 text-sm text-text-tertiary">
                          <Users className="w-4 h-4" />
                          <span>{room.playersCount}/{room.maxPlayers}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-green-400">
                          <Clock className="w-4 h-4" />
                        <span>5dk</span>
                      </div>
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="btn-base px-4 py-2"
                    >
                      Katıl
                    </motion.button>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
  )
}                {[1, 2, 3].map((_, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + index * 0.1 }}
                    whileHover={{ scale: 1.02 }}
                    className="glass-card rounded-xl p-4 flex items-center gap-4 cursor-pointer"
                  >
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-pink-500 flex items-center justify-center text-white font-bold">
                      {index + 1}
                    </div>
                    
                    <div className="flex-1">
                      <p className="font-semibold">Room #{Math.floor(Math.random() * 10000)}</p>
                      <p className="text-sm text-text-tertiary">Classic • 4/8 players</p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2 text-sm text-text-tertiary">
                        <Users className="w-4 h-4" />
                        <span>4/8</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-green-400">
                        <Clock className="w-4 h-4" />
                        <span>5dk</span>
                      </div>
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="btn-base px-4 py-2"
                    >
                      Katıl
                    </motion.button>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
  )
}                    transition={{ delay: 0.4 + index * 0.1 }}
                    whileHover={{ scale: 1.02 }}
                    className="glass-card rounded-xl p-4 flex items-center gap-4 cursor-pointer"
                  >
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-pink-500 flex items-center justify-center text-white font-bold">
                      {index + 1}
                    </div>
                    
                    <div className="flex-1">
                      <p className="font-semibold">Room #{Math.floor(Math.random() * 10000)}</p>
                      <p className="text-sm text-text-tertiary">Classic • 4/8 players</p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2 text-sm text-text-tertiary">
                        <Users className="w-4 h-4" />
                        <span>4/8</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-green-400">
                        <Clock className="w-4 h-4" />
                        <span>5dk</span>
                      </div>
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="btn-base px-4 py-2"
                    >
                      Katıl
                    </motion.button>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
  )
}                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2 text-sm text-text-tertiary">
                        <Users className="w-4 h-4" />
                        <span>4/8</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-green-400">
                        <Clock className="w-4 h-4" />
                        <span>5dk</span>
                      </div>
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="btn-base px-4 py-2"
                    >
                      Katıl
                    </motion.button>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
  )
}                        <span>4/8</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-green-400">
                        <Clock className="w-4 h-4" />
                        <span>5dk</span>
                      </div>
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="btn-base px-4 py-2"
                    >
                      Katıl
                    </motion.button>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
  )
}                      <div className="flex items-center gap-2 text-sm text-green-400">
                        <Clock className="w-4 h-4" />
                        <span>5dk</span>
                      </div>
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="btn-base px-4 py-2"
                    >
                      Katıl
                    </motion.button>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
  )
}                      </div>
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="btn-base px-4 py-2"
                    >
                      Katıl
                    </motion.button>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
  )
}                      </div>
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="btn-base px-4 py-2"
                    >
                      Katıl
                    </motion.button>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
    </LanguageProvider>
  )
}                        <span>5dk</span>
                      </div>
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="btn-base px-4 py-2"
                    >
                      Katıl
                    </motion.button>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
    </LanguageProvider>
  )
}                        <Clock className="w-4 h-4" />
                        <span>5dk</span>
                      </div>
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="btn-base px-4 py-2"
                    >
                      Katıl
                    </motion.button>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
    </LanguageProvider>
  )
}                        <Clock className="w-4 h-4" />
                        <span>5dk</span>
                      </div>
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="btn-base px-4 py-2"
                    >
                      Katıl
                    </motion.button>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
    </LanguageProvider>
  )
}
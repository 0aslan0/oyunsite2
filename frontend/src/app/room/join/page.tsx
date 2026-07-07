'use client'

import { PremiumNavbar } from '@/components/navigation/premium-navbar'
import { EnhancedButton } from '@/components/ui/enhanced-button'
import { motion } from 'framer-motion'
import { useLanguage } from '@/contexts/language-context'
import { useRouter } from 'next/navigation'
import { 
  Lock, 
  ArrowRight, 
  Search,
  Users,
  Clock,
  Sparkles
} from 'lucide-react'
import { useState } from 'react'

export default function JoinRoomPage() {
  const { t } = useLanguage()
  const router = useRouter()
  const [roomCode, setRoomCode] = useState('')

  const handleJoin = () => {
    if (roomCode.length === 6) {
      router.push(`/game/${roomCode}`)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-bg-primary via-bg-secondary to-bg-tertiary flex items-center justify-center p-4">
      <PremiumNavbar />
          
          <div className="container-custom max-w-md">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card rounded-3xl p-8"
            >
              {/* Header */}
              <div className="text-center mb-8">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring' }}
                  className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-500 to-pink-500 flex items-center justify-center mx-auto mb-4 shadow-glow"
                >
                  <Lock className="w-10 h-10 text-white" />
                </motion.div>
                <h1 className="text-h3 gradient-text mb-2">{t('room.join.title')}</h1>
                <p className="text-text-tertiary">Oda kodunu gir ve katıl</p>
              </div>

              {/* Room Code Input */}
              <div className="mb-8">
                <label className="block text-sm font-medium mb-4 text-center">{t('room.join.roomCode')}</label>
                <div className="flex gap-3 justify-center mb-6">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <input
                      key={i}
                      type="text"
                      maxLength={1}
                      value={roomCode[i - 1] || ''}
                      onChange={(e) => {
                        const newCode = roomCode.split('')
                        newCode[i - 1] = e.target.value.toUpperCase()
                        setRoomCode(newCode.join(''))
                        if (e.target.value && i < 6) {
                          (e.target.nextElementSibling as HTMLElement)?.focus()
                        }
                      }}
                      className="w-14 h-14 text-center text-2xl font-bold rounded-xl bg-white/5 border border-white/10 focus:border-primary-500 focus:outline-none transition-colors"
                    />
                  ))}
                </div>
              </div>

              {/* Join Button */}
              <EnhancedButton
                onClick={handleJoin}
                disabled={roomCode.length !== 6}
                variant="primary"
                size="lg"
                className="w-full"
              >
                <span className="font-bold">{t('room.join.join')}</span>
                <ArrowRight className="w-5 h-5" />
              </EnhancedButton>

              {/* Active Rooms */}
              <div className="mt-8">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">Aktif Odalar</h3>
                  <div className="flex items-center gap-2 text-sm text-text-tertiary">
                    <Users className="w-4 h-4" />
                    <span>234 aktif</span>
                  </div>
                </div>

                <div className="space-y-3">
                  {[1, 2, 3].map((_, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      whileHover={{ scale: 1.02 }}
                      onClick={() => setRoomCode('ABC123')}
                      className="glass-card rounded-xl p-4 flex items-center gap-4 cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-pink-500 flex items-center justify-center text-white font-bold">
                        {index + 1}
                      </div>
                      
                      <div className="flex-1">
                        <p className="font-semibold">Room #{Math.floor(Math.random() * 10000)}</p>
                        <p className="text-sm text-text-tertiary">Classic • 4/8 players</p>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-green-400">
                        <Clock className="w-4 h-4" />
                        <span>5dk</span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
  )
}
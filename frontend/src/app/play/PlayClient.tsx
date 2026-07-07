'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { useAuthStore } from '@/store/auth-store'
import { useQuery } from '@tanstack/react-query'
import api from '@/lib/api'
import { toast } from 'react-hot-toast'
import { Copy, Clock, Loader2, Play, Trophy, Users, Zap, Sparkles, ArrowLeft } from 'lucide-react'

const modeOptions = [
  { key: 'casual', title: 'Casual', label: 'Hafif', description: 'Hızlı ve eğlenceli.', color: 'from-sky-500 to-cyan-500', icon: Zap },
  { key: 'ranked', title: 'Ranked', label: 'Dereceli', description: 'ELO hesaplamalı rekabet.', color: 'from-purple-500 to-fuchsia-500', icon: Trophy },
  { key: 'daily_challenge', title: 'Daily Challenge', label: 'Günlük', description: 'Her gün farklı sorular.', color: 'from-amber-500 to-orange-500', icon: Sparkles },
  { key: 'higher_or_lower', title: 'Hangisi Daha Pahalı?', label: 'Daha Pahalı', description: 'Hangi ürün daha pahalı?', color: 'from-emerald-500 to-teal-500', icon: Clock }
]

export default function PlayClient() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const user = useAuthStore((state) => state.user)
  const [mode, setMode] = useState(searchParams.get('mode') || 'casual')
  const [roomCode, setRoomCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [creatingGame, setCreatingGame] = useState(false)

  useEffect(() => {
    const paramMode = searchParams.get('mode')
    if (paramMode) {
      setMode(paramMode)
    }
  }, [searchParams])

  const modeDetails = modeOptions.find((option) => option.key === mode) || modeOptions[0]

  const { data: activeGames } = useQuery({
    queryKey: ['active-games'],
    queryFn: async () => {
      const response = await api.get('/games?status=playing')
      return response.data
    },
    enabled: !!user,
  })

  useEffect(() => {
    if (!user) {
      router.push('/auth/login')
    }
  }, [user, router])

  const handleJoinRoom = async () => {
    if (!roomCode) {
      toast.error('Please enter a room code')
      return
    }

    setLoading(true)
    try {
      await api.post('/games/join', { roomCode })
      router.push(`/game/${roomCode}`)
    } catch (error: unknown) {
      const message =
        error && typeof error === 'object' && 'response' in error
          ? (error as any).response?.data?.message
          : 'Failed to join room'
      toast.error(message || 'Failed to join room')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateGame = async () => {
    setCreatingGame(true)
    try {
      const response = await api.post('/games', {
        name: `${user?.username}'s Game`,
        mode: mode.toUpperCase(),
        settings: {
          timePerQuestion: 30,
          roundCount: 10,
          maxPlayers: 10,
          minPlayers: 2,
          categories: [],
          countries: [],
          difficulty: 'mixed',
        },
        isPrivate: false,
      })

      router.push(`/game/${response.data.roomCode}`)
    } catch (error: unknown) {
      const message =
        error && typeof error === 'object' && 'response' in error
          ? (error as any).response?.data?.message
          : 'Failed to create game'
      toast.error(message || 'Failed to create game')
    } finally {
      setCreatingGame(false)
    }
  }

  const copyRoomCode = (code: string) => {
    navigator.clipboard.writeText(code)
    toast.success('Room code copied!')
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold gradient-text">PriceGuess</h1>
            <p className="text-sm text-muted-foreground">{modeDetails.description}</p>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => router.push('/dashboard')}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="rounded-3xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200">{modeDetails.title}</div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] mb-8">
            <Card>
              <CardHeader>
                <CardTitle>Oyun Modu Seç</CardTitle>
                <CardDescription>Hangi deneyimi oynamak istiyorsun?</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  {modeOptions.map((option) => (
                    <button
                      key={option.key}
                      onClick={() => setMode(option.key)}
                      className={`rounded-3xl border px-4 py-4 text-left transition-all ${
                        mode === option.key
                          ? 'border-cyan-400 bg-cyan-500/10 shadow-lg shadow-cyan-500/10'
                          : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-semibold text-white">{option.title}</p>
                          <p className="mt-1 text-sm text-slate-400">{option.label}</p>
                        </div>
                        <option.icon className="h-5 w-5 text-cyan-400" />
                      </div>
                      <p className="mt-3 text-sm text-slate-300">{option.description}</p>
                    </button>
                  ))}
                </div>

                <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-5">
                  <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Seçili mod</p>
                  <div className="mt-3 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-2xl font-semibold text-white">{modeDetails.title}</p>
                      <p className="mt-2 text-sm text-slate-400">{modeDetails.description}</p>
                    </div>
                    <span className="rounded-full bg-cyan-500/10 px-4 py-2 text-sm text-cyan-200">{modeDetails.label}</span>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <Button className="w-full" size="lg" onClick={handleCreateGame} disabled={creatingGame}>
                    {creatingGame ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Oda Oluşturuluyor
                      </>
                    ) : (
                      <>
                        <Play className="mr-2 h-5 w-5" />
                        Oda Oluştur
                      </>
                    )}
                  </Button>
                  <Button variant="outline" className="w-full" size="lg" onClick={handleJoinRoom} disabled={loading}>
                    {loading ? 'Bağlanıyor...' : 'Odaya Katıl'}
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Geçerli Mod</CardTitle>
                <CardDescription>Arkadaşlarınla seçilen deneyim</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
                  <div className="flex items-center gap-3 text-slate-100">
                    <Zap className="h-6 w-6 text-cyan-300" />
                    <div>
                      <p className="text-lg font-semibold text-white">{modeDetails.title}</p>
                      <p className="mt-1 text-sm text-slate-400">{modeDetails.description}</p>
                    </div>
                  </div>
                  <div className="mt-6 grid gap-3">
                    <div className="rounded-3xl bg-slate-950/80 p-4 text-sm text-slate-300">
                      Aktif oyun modu ile daha fazla rekabet ve daha güçlü skorlar elde et.
                    </div>
                    <div className="rounded-3xl bg-cyan-500/10 p-4 text-sm text-slate-200">
                      Bu modda ELO puanı kazanabilir ve liderlik tablosuna tırmanabilirsiniz.
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <div className="rounded-[2rem] border border-white/10 bg-slate-900/90 p-8 shadow-2xl shadow-slate-950/40 backdrop-blur-xl">
              <h2 className="text-2xl font-bold mb-6">Canlı Oyunlar</h2>
              <div className="space-y-4">
                {activeGames && activeGames.data.length > 0 ? (
                  activeGames.data.slice(0, 5).map((game: any) => (
                    <motion.div
                      key={game.id}
                      whileHover={{ scale: 1.01 }}
                      className="rounded-3xl border border-white/10 bg-white/5 p-4"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="font-semibold text-white">{game.name}</p>
                          <p className="text-sm text-slate-400">{game.players.length}/{game.settings.maxPlayers} oyuncu</p>
                        </div>
                        <span className="rounded-full bg-cyan-500/10 px-3 py-1 text-sm text-cyan-200">{game.mode}</span>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <p className="text-slate-400 py-10 text-center">Henüz aktif oyun yok. ilk sen başlat!</p>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      </main>
    </div>
  )
}
